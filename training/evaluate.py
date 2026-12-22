"""Evaluate all saved models on validation split and evaluate the selected primary model once on test split."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

import joblib
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from feature_extraction import TARGET  # noqa: E402
from training.preprocess import sanitize_feature_frame  # noqa: E402
from training.train import compute_metrics  # noqa: E402

SPLITS_DIR = ROOT_DIR / "dataset" / "splits"
MODELS_DIR = ROOT_DIR / "models"


def evaluate_models() -> dict[str, Any]:
    """Compare all 3 models on validation and evaluate only the primary model on test."""
    metadata_path = MODELS_DIR / "metadata.json"
    if not metadata_path.exists():
        raise FileNotFoundError("models/metadata.json not found. Run training/train.py first.")

    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    primary_model = metadata["primary_model"]

    val_df = pd.read_csv(SPLITS_DIR / "validation.csv", dtype={"sample_id": str})
    test_df = pd.read_csv(SPLITS_DIR / "test.csv", dtype={"sample_id": str})

    X_val = sanitize_feature_frame(val_df)
    y_val = val_df[TARGET].astype(int)
    X_test = sanitize_feature_frame(test_df)
    y_test = test_df[TARGET].astype(int)

    validation_results: dict[str, Any] = {}
    loaded_models: dict[str, Any] = {}
    for model_key, info in metadata["models"].items():
        model_path = MODELS_DIR / info["artifact_file"]
        pipeline = joblib.load(model_path)
        loaded_models[model_key] = pipeline
        val_preds = pipeline.predict(X_val)
        val_proba = pipeline.predict_proba(X_val)[:, 1] if hasattr(pipeline, "predict_proba") else None
        validation_results[model_key] = compute_metrics(y_val, val_preds, val_proba)

    primary_pipeline = loaded_models[primary_model]
    test_preds = primary_pipeline.predict(X_test)
    test_proba = primary_pipeline.predict_proba(X_test)[:, 1] if hasattr(primary_pipeline, "predict_proba") else None
    primary_test_metrics = compute_metrics(y_test, test_preds, test_proba)

    results = {
        "model_version": metadata["model_version"],
        "primary_model": primary_model,
        "validation_split_size": int(len(val_df)),
        "validation_comparison": validation_results,
        "test_evaluation": {
            "model": primary_model,
            "split_size": int(len(test_df)),
            "metrics": primary_test_metrics,
        },
        "limitation_note": metadata["limitation_note"],
    }

    (MODELS_DIR / "evaluation_results.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    return results


if __name__ == "__main__":
    report = evaluate_models()
    print(f"Validation Comparison (n={report['validation_split_size']}):")
    for model_key, m in report["validation_comparison"].items():
        print(
            f"  {model_key:20s} | acc={m['accuracy']:.4f} f1={m['f1']:.4f} "
            f"ll={m.get('log_loss', 0):.4f} brier={m.get('brier_score', 0):.4f} "
            f"ece={m.get('ece', 0):.4f} cm={m['confusion_matrix']}"
        )
    te = report["test_evaluation"]
    tm = te["metrics"]
    print(f"\nFinal Test Evaluation for Primary Model '{te['model']}' (n={te['split_size']}):")
    print(
        f"  acc={tm['accuracy']:.4f} prec={tm['precision']:.4f} rec={tm['recall']:.4f} "
        f"f1={tm['f1']:.4f} ll={tm.get('log_loss', 0):.4f} brier={tm.get('brier_score', 0):.4f} "
        f"ece={tm.get('ece', 0):.4f} cm={tm['confusion_matrix']}"
    )
