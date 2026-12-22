"""Model loading and inference service for CodeStruct."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Mapping

import joblib

from backend.app.core.config import DEFAULT_FLAG_THRESHOLD, METADATA_PATH, MODELS_DIR
from feature_extraction import FEATURE_COLUMNS
from training.preprocess import features_dict_to_frame


class ModelNotReadyError(RuntimeError):
    """Raised when trained models or metadata cannot be loaded."""


class UnknownModelError(ValueError):
    """Raised when a requested model name is not registered or loaded."""


class ModelRegistry:
    """Loads saved Joblib pipelines once and serves predictions without retraining."""

    def __init__(self, models_dir: Path = MODELS_DIR, metadata_path: Path = METADATA_PATH) -> None:
        self.models_dir = models_dir
        self.metadata_path = metadata_path
        self.metadata: dict[str, Any] = {}
        self.pipelines: dict[str, Any] = {}

    def load(self) -> None:
        self.metadata = {}
        self.pipelines = {}
        if not self.metadata_path.exists():
            return

        self.metadata = json.loads(self.metadata_path.read_text(encoding="utf-8"))
        for model_key, info in self.metadata.get("models", {}).items():
            artifact_path = self.models_dir / info["artifact_file"]
            if artifact_path.exists():
                self.pipelines[model_key] = joblib.load(artifact_path)

    def is_ready(self) -> bool:
        return bool(self.pipelines)

    def primary_model(self) -> str | None:
        primary = self.metadata.get("primary_model")
        if primary and primary in self.pipelines:
            return primary
        return next(iter(self.pipelines), None)

    def available_model_names(self) -> list[str]:
        return list(self.pipelines.keys())

    def list_models(self) -> list[dict[str, Any]]:
        primary = self.primary_model()
        items: list[dict[str, Any]] = []
        for model_key, info in self.metadata.get("models", {}).items():
            items.append(
                {
                    "name": model_key,
                    "display_name": info.get("display_name", model_key),
                    "role": info.get("role", ""),
                    "is_primary": model_key == primary,
                    "available": model_key in self.pipelines,
                    "validation_metrics": info.get("validation_metrics", {}),
                }
            )
        return items

    def feature_columns(self) -> list[str]:
        return list(self.metadata.get("feature_columns", FEATURE_COLUMNS))

    def predict(
        self,
        features: Mapping[str, float | int],
        requested_model: str | None = None,
        flag_threshold: float | None = None,
    ) -> dict[str, Any]:
        if not self.is_ready():
            raise ModelNotReadyError(
                "No trained models are loaded. Run the training pipeline before inference."
            )

        model_key = (requested_model or "").strip() or self.primary_model()
        if not model_key or model_key not in self.pipelines:
            available = ", ".join(self.available_model_names()) or "none"
            raise UnknownModelError(
                f"Model '{requested_model}' is not available. Available models: {available}."
            )

        threshold = DEFAULT_FLAG_THRESHOLD if flag_threshold is None else float(flag_threshold)
        pipeline = self.pipelines[model_key]
        frame = features_dict_to_frame(features)

        if hasattr(pipeline, "predict_proba"):
            probs = pipeline.predict_proba(frame)[0]
            classes = list(getattr(pipeline, "classes_", [0, 1]))
            prob_map = {int(cls): float(p) for cls, p in zip(classes, probs)}
            prob_unstructured = round(prob_map.get(0, 0.0), 4)
            prob_structured = round(prob_map.get(1, 0.0), 4)
            is_unstructured = prob_unstructured >= threshold
            pred_label = 0 if is_unstructured else 1
        else:
            pred_label = int(pipeline.predict(frame)[0])
            prob_structured = 1.0 if pred_label == 1 else 0.0
            prob_unstructured = 1.0 - prob_structured

        model_info = self.metadata.get("models", {}).get(model_key, {})
        return {
            "model": model_key,
            "model_display_name": model_info.get("display_name", model_key),
            "prediction": pred_label,
            "classification": "Structured" if pred_label == 1 else "Unstructured",
            "flag_threshold": round(threshold, 4),
            "probabilities": {
                "structured": prob_structured,
                "unstructured": prob_unstructured,
            },
        }


model_registry = ModelRegistry()
