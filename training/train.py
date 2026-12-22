"""Train, prune features via permutation importance, calibrate, and save v4.0.0 multi-language classifiers."""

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
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    log_loss,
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
MODEL_VERSION = "4.0.0"
RANDOM_STATE = 42
MIN_SELECTED_FEATURES = 15


def expected_calibration_error(y_true: np.ndarray, y_proba: np.ndarray, n_bins: int = 10) -> float:
    """Compute 10-bin Expected Calibration Error (ECE) on predicted class-1 probabilities."""
    bins = np.linspace(0.0, 1.0, n_bins + 1)
    ece = 0.0
    n = max(1, len(y_true))
    for i in range(n_bins):
        lo, hi = bins[i], bins[i + 1]
        if i == n_bins - 1:
            mask = (y_proba >= lo) & (y_proba <= hi)
        else:
            mask = (y_proba >= lo) & (y_proba < hi)
        count = int(mask.sum())
        if count == 0:
            continue
        acc = float(y_true[mask].mean())
        conf = float(y_proba[mask].mean())
        ece += (count / n) * abs(acc - conf)
    return round(float(ece), 4)


def compute_metrics(
    y_true: pd.Series | np.ndarray,
    y_pred: Any,
    y_proba: np.ndarray | None = None,
) -> dict[str, Any]:
    """Compute binary metrics plus probability calibration quality (log_loss, Brier, ECE, ROC-AUC)."""
    yt = np.asarray(y_true, dtype=int)
    metrics: dict[str, Any] = {
        "accuracy": round(float(accuracy_score(yt, y_pred)), 4),
        "precision": round(float(precision_score(yt, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(yt, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(yt, y_pred, zero_division=0)), 4),
        "confusion_matrix": confusion_matrix(yt, y_pred, labels=[0, 1]).tolist(),
    }
    if y_proba is not None and len(np.unique(yt)) == 2:
        clipped = np.clip(np.asarray(y_proba, dtype=float), 1e-6, 1.0 - 1e-6)
        metrics["roc_auc"] = round(float(roc_auc_score(yt, clipped)), 4)
        metrics["brier_score"] = round(float(brier_score_loss(yt, clipped)), 4)
        metrics["log_loss"] = round(float(log_loss(yt, clipped)), 4)
        metrics["ece"] = expected_calibration_error(yt, clipped)
    return metrics


def _get_selected_indices(pipeline: Pipeline) -> list[int]:
    prep = pipeline.named_steps.get("preprocess")
    if prep is not None and hasattr(prep, "named_steps") and "selector" in prep.named_steps:
        idx = prep.named_steps["selector"].feature_indices
        if idx is not None:
            return list(idx)
    return list(range(len(FEATURE_COLUMNS)))


def _extract_top_feature_importances(pipeline: Pipeline, top_k: int = 10) -> dict[str, float]:
    """Extract normalized top_k feature importances mapped back to canonical FEATURE_COLUMNS."""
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
    indices = _get_selected_indices(pipeline)
    if total <= 0.0 or len(raw) != len(indices):
        return {}
    pairs = sorted(
        ((FEATURE_COLUMNS[col_idx], round(float(val / total), 4)) for col_idx, val in zip(indices, raw)),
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
            "estimator_cls": DecisionTreeClassifier,
            "param_grid": {
                "criterion": ["gini", "entropy"],
                "max_depth": [5, 7, 9, 12],
                "min_samples_split": [8, 16],
                "min_samples_leaf": [4, 8, 12],
                "ccp_alpha": [0.0, 0.001, 0.003],
                "random_state": [RANDOM_STATE],
            },
        },
        "random_forest": {
            "display_name": "Random Forest",
            "role": "Calibrated ensemble model",
            "scale_features": False,
            "estimator_cls": RandomForestClassifier,
            "param_grid": {
                "n_estimators": [200],
                "max_depth": [8, 12, 16],
                "min_samples_split": [4, 8],
                "min_samples_leaf": [2, 4],
                "max_features": ["sqrt", "log2"],
                "random_state": [RANDOM_STATE],
            },
        },
        "logistic_regression": {
            "display_name": "Logistic Regression",
            "role": "Calibrated scaled linear model",
            "scale_features": True,
            "estimator_cls": LogisticRegression,
            "param_grid": {
                "alpha": [0.5, 1.5, 5.0, 15.0, 50.0],
                "solver": ["lbfgs"],
                "max_iter": [2000],
                "random_state": [RANDOM_STATE],
            },
        },
    }


def _fit_and_eval(
    spec: dict[str, Any],
    params: dict[str, Any],
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_val: pd.DataFrame,
    y_val: pd.Series,
    *,
    feature_indices: list[int] | None = None,
    calibration: str = "raw",
) -> tuple[Pipeline, dict[str, Any]]:
    base_clf = spec["estimator_cls"](**params)
    clf: Any = base_clf
    if calibration == "sigmoid":
        clf = CalibratedClassifierCV(estimator=base_clf, method="sigmoid", cv=5)
    pipe = Pipeline(
        steps=[
            ("preprocess", build_preprocessor(scale_features=spec["scale_features"], feature_indices=feature_indices)),
            ("classifier", clf),
        ]
    )
    pipe.fit(X_train, y_train)
    preds = pipe.predict(X_val)
    proba = pipe.predict_proba(X_val)[:, 1]
    return pipe, compute_metrics(y_val, preds, proba)


def _prune_features(
    model_key: str,
    spec: dict[str, Any],
    best_params: dict[str, Any],
    base_pipe: Pipeline,
    base_metrics: dict[str, Any],
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_val: pd.DataFrame,
    y_val: pd.Series,
) -> tuple[list[int] | None, list[str], dict[str, float]]:
    perm = permutation_importance(
        base_pipe,
        X_val,
        y_val,
        scoring="neg_log_loss",
        n_repeats=10,
        random_state=RANDOM_STATE,
    )
    perm_map = {
        col: round(float(mean), 5)
        for col, mean in sorted(zip(FEATURE_COLUMNS, perm.importances_mean), key=lambda x: -x[1])
    }

    positive_idx = [i for i, m in enumerate(perm.importances_mean) if m > 0.0]
    if len(positive_idx) < MIN_SELECTED_FEATURES:
        ranked_idx = sorted(range(len(FEATURE_COLUMNS)), key=lambda i: perm.importances_mean[i], reverse=True)
        selected_idx = sorted(ranked_idx[:MIN_SELECTED_FEATURES])
    else:
        selected_idx = sorted(positive_idx)

    if len(selected_idx) == len(FEATURE_COLUMNS):
        return None, [], perm_map

    _, pruned_metrics = _fit_and_eval(
        spec, best_params, X_train, y_train, X_val, y_val, feature_indices=selected_idx, calibration="raw"
    )
    full_ll = float(base_metrics.get("log_loss", 1.0))
    pruned_ll = float(pruned_metrics.get("log_loss", 1.0))
    if pruned_ll <= full_ll + 0.005 and pruned_metrics["f1"] >= base_metrics["f1"] - 0.005:
        pruned_names = [FEATURE_COLUMNS[i] for i in range(len(FEATURE_COLUMNS)) if i not in selected_idx]
        print(
            f"  [{model_key}] pruned {len(pruned_names)} low-value features "
            f"(ll {full_ll:.4f} -> {pruned_ll:.4f}, f1 {base_metrics['f1']:.4f} -> {pruned_metrics['f1']:.4f})",
            flush=True,
        )
        return selected_idx, pruned_names, perm_map

    print(
        f"  [{model_key}] kept all {len(FEATURE_COLUMNS)} features "
        f"(pruned ll {pruned_ll:.4f} > full {full_ll:.4f} + 0.005)",
        flush=True,
    )
    return None, [], perm_map


def _select_calibration(
    model_key: str,
    spec: dict[str, Any],
    best_params: dict[str, Any],
    selected_idx: list[int] | None,
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_val: pd.DataFrame,
    y_val: pd.Series,
) -> tuple[str, Pipeline, dict[str, Any]]:
    raw_pipe, raw_m = _fit_and_eval(
        spec, best_params, X_train, y_train, X_val, y_val, feature_indices=selected_idx, calibration="raw"
    )
    sig_pipe, sig_m = _fit_and_eval(
        spec, best_params, X_train, y_train, X_val, y_val, feature_indices=selected_idx, calibration="sigmoid"
    )
    raw_ll = float(raw_m.get("log_loss", 1.0))
    sig_ll = float(sig_m.get("log_loss", 1.0))
    raw_ece = float(raw_m.get("ece", 1.0))
    sig_ece = float(sig_m.get("ece", 1.0))

    # Prefer 5-fold sigmoid calibration whenever it improves or closely matches log_loss/ECE
    if (sig_ll <= raw_ll + 0.005) and (sig_ece <= raw_ece + 0.01):
        chosen, pipe, metrics = "sigmoid", sig_pipe, sig_m
    else:
        chosen, pipe, metrics = "raw", raw_pipe, raw_m

    print(
        f"  [{model_key}] calibration={chosen} | raw(ll={raw_ll:.4f}, ece={raw_ece:.4f}) "
        f"vs sig(ll={sig_ll:.4f}, ece={sig_ece:.4f})",
        flush=True,
    )
    return chosen, pipe, metrics


def _tune_model(
    model_key: str,
    spec: dict[str, Any],
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_val: pd.DataFrame,
    y_val: pd.Series,
) -> tuple[Pipeline, dict[str, Any], dict[str, Any], dict[str, Any]]:
    best_pipe: Pipeline | None = None
    best_params: dict[str, Any] = {}
    best_metrics: dict[str, Any] = {}
    best_score: tuple[float, float, float, float] = (-1.0, -10.0, -1.0, -1.0)

    for params in ParameterGrid(spec["param_grid"]):
        pipe, metrics = _fit_and_eval(spec, params, X_train, y_train, X_val, y_val, calibration="raw")
        score = (
            round(metrics["f1"], 3),
            -round(float(metrics.get("log_loss", 1.0)), 4),
            -round(float(metrics.get("brier_score", 1.0)), 4),
            metrics["accuracy"],
        )
        if score > best_score:
            best_score = score
            best_pipe = pipe
            best_params = dict(params)
            best_metrics = metrics

    if best_pipe is None:
        raise RuntimeError(f"Failed to tune model '{model_key}'.")

    selected_idx, pruned_names, perm_map = _prune_features(
        model_key, spec, best_params, best_pipe, best_metrics, X_train, y_train, X_val, y_val
    )
    cal_method, final_pipe, final_metrics = _select_calibration(
        model_key, spec, best_params, selected_idx, X_train, y_train, X_val, y_val
    )
    selected_names = [FEATURE_COLUMNS[i] for i in (selected_idx if selected_idx is not None else range(len(FEATURE_COLUMNS)))]
    diagnostics = {
        "calibration_method": cal_method,
        "selected_features": selected_names,
        "pruned_features": pruned_names,
        "permutation_importances": perm_map,
    }
    print(
        f"[DONE] {model_key}: f1={final_metrics['f1']:.4f} acc={final_metrics['accuracy']:.4f} "
        f"ll={final_metrics.get('log_loss', 0):.4f} brier={final_metrics.get('brier_score', 0):.4f} "
        f"ece={final_metrics.get('ece', 0):.4f} feats={len(selected_names)}/30 cal={cal_method}",
        flush=True,
    )
    return final_pipe, best_params, final_metrics, diagnostics


def select_primary_model(model_summaries: dict[str, dict[str, Any]]) -> str:
    """Select primary model from validation F1, log-loss calibration, ensemble tie-breaker, and Brier score."""
    tie_priority = {"random_forest": 3, "logistic_regression": 2, "decision_tree": 1}

    def ranking_key(model_key: str) -> tuple[float, float, int, float]:
        m = model_summaries[model_key]["validation_metrics"]
        return (
            round(m["f1"], 3),
            -round(float(m.get("log_loss", 1.0)), 3),
            tie_priority.get(model_key, 0),
            -float(m.get("brier_score", 1.0)),
        )

    return max(model_summaries.keys(), key=ranking_key)


def _count_csv_rows(path: Path) -> int:
    if not path.exists():
        return 0
    with path.open("r", encoding="utf-8") as fh:
        return max(0, sum(1 for _ in fh) - 1)


def train_all() -> dict[str, Any]:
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
    importance_report: dict[str, Any] = {"model_version": MODEL_VERSION, "models": {}}

    for model_key, spec in _model_configs().items():
        pipe, best_params, val_metrics, diag = _tune_model(model_key, spec, X_train, y_train, X_val, y_val)
        joblib.dump(pipe, MODELS_DIR / f"{model_key}.joblib")

        model_summaries[model_key] = {
            "name": model_key,
            "display_name": spec["display_name"],
            "role": spec["role"],
            "artifact_file": f"{model_key}.joblib",
            "scaled_features": spec["scale_features"],
            "calibrated": diag["calibration_method"] != "raw",
            "calibration_method": diag["calibration_method"],
            "selected_feature_count": len(diag["selected_features"]),
            "pruned_features": diag["pruned_features"],
            "hyperparameters": best_params,
            "validation_metrics": val_metrics,
            "feature_importances": _extract_top_feature_importances(pipe, top_k=10),
        }
        importance_report["models"][model_key] = diag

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
        "selection_criterion": "Highest validation F1, lowest log-loss, ensemble tie-breaker, then Brier score",
        "limitation_note": (
            f"Models trained on {total_size} diverse, shortcut-free multi-language samples "
            "(including disjoint real repository modules and decoy-pattern hard negatives) "
            "with permutation-importance feature pruning and sigmoid probability calibration. "
            "See models/real_world_benchmark.json for strictly held-out real-world evaluation."
        ),
        "models": model_summaries,
    }
    (MODELS_DIR / "metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    (MODELS_DIR / "feature_importance_report.json").write_text(json.dumps(importance_report, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    meta = train_all()
    print(f"\nPrimary model selected: {meta['primary_model']}")
    print(f"Saved metadata -> {MODELS_DIR / 'metadata.json'}")
    print(f"Saved importance report -> {MODELS_DIR / 'feature_importance_report.json'}")
