"""Train, calibrate, and tune multi-language classifiers on 30 SDA/SOLID features."""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import ParameterGrid
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from feature_extraction import ALLOWED_EXT, FEATURE_COLUMNS, TARGET  # noqa: E402
from training.preprocess import build_preprocessor, sanitize_feature_frame  # noqa: E402

SPLITS_DIR = ROOT_DIR / "dataset" / "splits"
MODELS_DIR = ROOT_DIR / "models"
MODEL_VERSION = "3.0.0"
RANDOM_STATE = 42


def compute_metrics(
    y_true: pd.Series,
    y_pred: Any,
    y_proba: np.ndarray | None = None,
) -> dict[str, Any]:
    """Compute binary classification metrics, calibration (Brier), ROC-AUC, and confusion matrix."""
    metrics: dict[str, Any] = {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=[0, 1]).tolist(),
    }
    if y_proba is not None and len(np.unique(y_true)) == 2:
        metrics["roc_auc"] = round(float(roc_auc_score(y_true, y_proba)), 4)
        metrics["brier_score"] = round(float(brier_score_loss(y_true, y_proba)), 4)
    return metrics


def _extract_top_feature_importances(pipeline: Pipeline, top_k: int = 10) -> dict[str, float]:
    """Extract normalized top_k feature importances from raw or calibrated estimators."""
    clf = pipeline.named_steps.get("classifier")
    if clf is None:
        return {}

    raw_vecs: list[np.ndarray] = []
    if hasattr(clf, "calibrated_classifiers_"):
        for cal in clf.calibrated_classifiers_:
            est = getattr(cal, "estimator", None)
            if est is not None and hasattr(est, "feature_importances_"):
                raw_vecs.append(np.asarray(est.feature_importances_, dtype=float))
            elif est is not None and hasattr(est, "coef_"):
                raw_vecs.append(np.abs(np.asarray(est.coef_, dtype=float).ravel()))
    elif hasattr(clf, "feature_importances_"):
        raw_vecs.append(np.asarray(clf.feature_importances_, dtype=float))
    elif hasattr(clf, "coef_"):
        raw_vecs.append(np.abs(np.asarray(clf.coef_, dtype=float).ravel()))

    if not raw_vecs:
        return {}
    raw = np.mean(raw_vecs, axis=0)
    total = float(raw.sum())
    if total <= 0.0 or len(raw) != len(FEATURE_COLUMNS):
        return {}
    pairs = sorted(
        ((col, round(float(val / total), 4)) for col, val in zip(FEATURE_COLUMNS, raw)),
        key=lambda item: item[1],
        reverse=True,
    )
    return dict(pairs[:top_k])


def _model_configs() -> dict[str, dict[str, Any]]:
    return {
        "decision_tree": {
            "display_name": "Decision Tree",
            "role": "Calibrated tree baseline",
            "scale_features": False,
            "calibrate": True,
            "estimator_cls": DecisionTreeClassifier,
            "param_grid": {
                "criterion": ["gini", "entropy"],
                "max_depth": [6, 9, 12],
                "min_samples_split": [6, 12],
                "min_samples_leaf": [3, 6],
                "random_state": [RANDOM_STATE],
            },
        },
        "random_forest": {
            "display_name": "Random Forest",
            "role": "Calibrated ensemble model",
            "scale_features": False,
            "calibrate": True,
            "estimator_cls": RandomForestClassifier,
            "param_grid": {
                "n_estimators": [150],
                "max_depth": [8, 12, None],
                "min_samples_split": [4],
                "min_samples_leaf": [2, 4],
                "max_features": ["sqrt", "log2"],
                "random_state": [RANDOM_STATE],
            },
        },
        "logistic_regression": {
            "display_name": "Logistic Regression",
            "role": "Scaled linear model",
            "scale_features": True,
            "calibrate": False,
            "estimator_cls": LogisticRegression,
            "param_grid": {
                "alpha": [20.0, 5.0, 1.0, 0.2],
                "solver": ["lbfgs"],
                "max_iter": [2000],
                "random_state": [RANDOM_STATE],
            },
        },
    }


def _tune_model(
    model_key: str,
    spec: dict[str, Any],
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_val: pd.DataFrame,
    y_val: pd.Series,
) -> tuple[Pipeline, dict[str, Any], dict[str, Any]]:
    best_pipeline: Pipeline | None = None
    best_params: dict[str, Any] = {}
    best_metrics: dict[str, Any] = {}
    best_score: tuple[float, float, float, float] = (-1.0, -1.0, -1.0, -1.0)

    for params in ParameterGrid(spec["param_grid"]):
        base_clf = spec["estimator_cls"](**params)
        pipeline = Pipeline(
            steps=[
                ("preprocess", build_preprocessor(scale_features=spec["scale_features"])),
                ("classifier", base_clf),
            ]
        )
        pipeline.fit(X_train, y_train)
        val_preds = pipeline.predict(X_val)
        val_proba = pipeline.predict_proba(X_val)[:, 1] if hasattr(pipeline, "predict_proba") else None
        metrics = compute_metrics(y_val, val_preds, val_proba)
        neg_brier = -float(metrics.get("brier_score", 1.0))
        score = (metrics["f1"], metrics["accuracy"], neg_brier, metrics["recall"])
        if score > best_score:
            best_score = score
            best_pipeline = pipeline
            best_params = dict(params)
            best_metrics = metrics

    if best_pipeline is None:
        raise RuntimeError(f"Failed to tune model '{model_key}'.")

    # Apply 5-fold sigmoid probability calibration to the selected best estimator
    if spec.get("calibrate"):
        cal_pipeline = Pipeline(
            steps=[
                ("preprocess", build_preprocessor(scale_features=spec["scale_features"])),
                ("classifier", CalibratedClassifierCV(estimator=spec["estimator_cls"](**best_params), method="sigmoid", cv=5)),
            ]
        )
        cal_pipeline.fit(X_train, y_train)
        cal_preds = cal_pipeline.predict(X_val)
        cal_proba = cal_pipeline.predict_proba(X_val)[:, 1]
        best_pipeline = cal_pipeline
        best_metrics = compute_metrics(y_val, cal_preds, cal_proba)

    print(f"[DONE] {model_key}: f1={best_metrics['f1']:.4f} brier={best_metrics.get('brier_score', 0):.4f}", flush=True)
    return best_pipeline, best_params, best_metrics


def select_primary_model(model_summaries: dict[str, dict[str, Any]]) -> str:
    """Select the primary model strictly from validation metrics (F1, accuracy, calibration, recall)."""
    tie_priority = {"random_forest": 3, "logistic_regression": 2, "decision_tree": 1}

    def ranking_key(model_key: str) -> tuple[float, float, int, float, float]:
        m = model_summaries[model_key]["validation_metrics"]
        return (
            round(m["f1"], 4),
            round(m["accuracy"], 4),
            tie_priority.get(model_key, 0),
            -float(m.get("brier_score", 1.0)),
            m["recall"],
        )

    return max(model_summaries.keys(), key=ranking_key)


def _count_csv_rows(path: Path) -> int:
    if not path.exists():
        return 0
    with path.open("r", encoding="utf-8") as fh:
        return max(0, sum(1 for _ in fh) - 1)


def train_all() -> dict[str, Any]:
    """Load train and validation splits, tune calibrated models, and persist Joblib artifacts + metadata."""
    train_path = SPLITS_DIR / "train.csv"
    val_path = SPLITS_DIR / "validation.csv"
    test_path = SPLITS_DIR / "test.csv"
    if not train_path.exists() or not val_path.exists():
        raise FileNotFoundError("Split files not found. Run training/split_dataset.py first.")

    train_df = pd.read_csv(train_path, dtype={"sample_id": str})
    val_df = pd.read_csv(val_path, dtype={"sample_id": str})
    test_size = _count_csv_rows(test_path)
    total_size = int(len(train_df) + len(val_df) + test_size)

    X_train = sanitize_feature_frame(train_df)
    y_train = train_df[TARGET].astype(int)
    X_val = sanitize_feature_frame(val_df)
    y_val = val_df[TARGET].astype(int)

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    model_summaries: dict[str, dict[str, Any]] = {}

    for model_key, spec in _model_configs().items():
        pipeline, best_params, val_metrics = _tune_model(
            model_key, spec, X_train, y_train, X_val, y_val
        )
        artifact_path = MODELS_DIR / f"{model_key}.joblib"
        joblib.dump(pipeline, artifact_path)

        model_summaries[model_key] = {
            "name": model_key,
            "display_name": spec["display_name"],
            "role": spec["role"],
            "artifact_file": artifact_path.name,
            "scaled_features": spec["scale_features"],
            "calibrated": bool(spec.get("calibrate")),
            "hyperparameters": best_params,
            "validation_metrics": val_metrics,
            "feature_importances": _extract_top_feature_importances(pipeline, top_k=10),
        }

    primary_model = select_primary_model(model_summaries)

    metadata = {
        "model_version": MODEL_VERSION,
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "feature_count": len(FEATURE_COLUMNS),
        "feature_columns": FEATURE_COLUMNS,
        "supported_extensions_count": len(ALLOWED_EXT),
        "target_mapping": {"0": "Unstructured", "1": "Structured"},
        "dataset_splits": {
            "total_size": total_size,
            "train_size": int(len(train_df)),
            "validation_size": int(len(val_df)),
            "test_size": int(test_size),
        },
        "primary_model": primary_model,
        "selection_criterion": "Highest validation F1-score, accuracy, lowest Brier score, then recall",
        "limitation_note": (
            f"Models were trained on {total_size} multi-language samples across 13 core extensions "
            f"and {len(FEATURE_COLUMNS)} SDA/SOLID/design-pattern features with sigmoid probability calibration. "
            "Synthetic training metrics do not replace real-world evaluation; see models/real_world_benchmark.json."
        ),
        "models": model_summaries,
    }

    (MODELS_DIR / "metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    meta = train_all()
    print(f"Trained 3 models on {meta['feature_count']} features. Primary model selected: {meta['primary_model']}")
    for key, info in meta["models"].items():
        vm = info["validation_metrics"]
        print(
            f"  {key:20s} | acc={vm['accuracy']:.4f} f1={vm['f1']:.4f} "
            f"auc={vm.get('roc_auc', 0):.4f} brier={vm.get('brier_score', 0):.4f} | params={info['hyperparameters']}"
        )
