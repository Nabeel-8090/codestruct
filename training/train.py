"""Train and tune Decision Tree, Random Forest, and Logistic Regression on train/validation splits."""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.model_selection import ParameterGrid, StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from feature_extraction import FEATURE_COLUMNS, TARGET  # noqa: E402
from training.preprocess import build_preprocessor, sanitize_feature_frame  # noqa: E402

SPLITS_DIR = ROOT_DIR / "dataset" / "splits"
MODELS_DIR = ROOT_DIR / "models"
MODEL_VERSION = "1.0.0"
RANDOM_STATE = 42


def compute_metrics(y_true: pd.Series, y_pred: Any) -> dict[str, Any]:
    """Compute standard binary classification metrics and confusion matrix."""
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=[0, 1]).tolist(),
    }


def _model_configs() -> dict[str, dict[str, Any]]:
    return {
        "decision_tree": {
            "display_name": "Decision Tree",
            "role": "Baseline tree model",
            "scale_features": False,
            "estimator_cls": DecisionTreeClassifier,
            "param_grid": {
                "criterion": ["gini", "entropy"],
                "max_depth": [3, 4, 5, 6, None],
                "min_samples_split": [2, 5, 10],
                "min_samples_leaf": [1, 2, 4],
                "random_state": [RANDOM_STATE],
            },
        },
        "random_forest": {
            "display_name": "Random Forest",
            "role": "Ensemble candidate",
            "scale_features": False,
            "estimator_cls": RandomForestClassifier,
            "param_grid": {
                "n_estimators": [100, 200],
                "max_depth": [4, 6, 8, None],
                "min_samples_split": [2, 5],
                "min_samples_leaf": [1, 2],
                "max_features": ["sqrt", "log2"],
                "random_state": [RANDOM_STATE],
            },
        },
        "logistic_regression": {
            "display_name": "Logistic Regression",
            "role": "Linear baseline model",
            "scale_features": True,
            "estimator_cls": LogisticRegression,
            "param_grid": {
                "C": [0.01, 0.1, 1.0, 5.0, 10.0],
                "solver": ["lbfgs"],
                "max_iter": [1000],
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
    best_cv_f1: float = -1.0
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)

    for params in ParameterGrid(spec["param_grid"]):
        pipeline = Pipeline(
            steps=[
                ("preprocess", build_preprocessor(scale_features=spec["scale_features"])),
                ("classifier", spec["estimator_cls"](**params)),
            ]
        )
        cv_f1 = float(cross_val_score(pipeline, X_train, y_train, cv=cv, scoring="f1", n_jobs=-1).mean())
        if cv_f1 > best_cv_f1:
            best_cv_f1 = cv_f1
            best_params = dict(params)

    if not best_params:
        raise RuntimeError(f"Failed to tune model '{model_key}'.")

    best_pipeline = Pipeline(
        steps=[
            ("preprocess", build_preprocessor(scale_features=spec["scale_features"])),
            ("classifier", spec["estimator_cls"](**best_params)),
        ]
    )
    best_pipeline.fit(X_train, y_train)
    val_preds = best_pipeline.predict(X_val)
    best_metrics = compute_metrics(y_val, val_preds)
    return best_pipeline, best_params, best_metrics


def select_primary_model(model_summaries: dict[str, dict[str, Any]]) -> str:
    """Select the primary model strictly from validation metrics (F1, accuracy, recall)."""
    tie_priority = {"random_forest": 3, "logistic_regression": 2, "decision_tree": 1}

    def ranking_key(model_key: str) -> tuple[float, float, float, int]:
        m = model_summaries[model_key]["validation_metrics"]
        return (m["f1"], m["accuracy"], m["recall"], tie_priority.get(model_key, 0))

    return max(model_summaries.keys(), key=ranking_key)


def train_all() -> dict[str, Any]:
    """Load train and validation splits, tune models, and persist Joblib artifacts + metadata."""
    train_path = SPLITS_DIR / "train.csv"
    val_path = SPLITS_DIR / "validation.csv"
    if not train_path.exists() or not val_path.exists():
        raise FileNotFoundError("Split files not found. Run training/split_dataset.py first.")

    train_df = pd.read_csv(train_path, dtype={"sample_id": str})
    val_df = pd.read_csv(val_path, dtype={"sample_id": str})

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
            "hyperparameters": best_params,
            "validation_metrics": val_metrics,
        }

    primary_model = select_primary_model(model_summaries)

    metadata = {
        "model_version": MODEL_VERSION,
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "feature_columns": FEATURE_COLUMNS,
        "target_mapping": {"0": "Unstructured", "1": "Structured"},
        "dataset_splits": {
            "train_size": int(len(train_df)),
            "validation_size": int(len(val_df)),
        },
        "primary_model": primary_model,
        "selection_criterion": "Highest validation F1-score (tie-broken by accuracy, then recall)",
        "limitation_note": (
            "Models were trained on 200 LLM-generated JavaScript/TypeScript samples; "
            "validation performance on synthetic code does not guarantee generalization to all real-world codebases."
        ),
        "models": model_summaries,
    }

    (MODELS_DIR / "metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    meta = train_all()
    print(f"Trained 3 models. Primary model selected on validation set: {meta['primary_model']}")
    for key, info in meta["models"].items():
        vm = info["validation_metrics"]
        print(
            f"  {key:20s} | acc={vm['accuracy']:.4f} prec={vm['precision']:.4f} "
            f"rec={vm['recall']:.4f} f1={vm['f1']:.4f} | params={info['hyperparameters']}"
        )
