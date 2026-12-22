"""Shared preprocessing utilities and picklable feature-subset selection for training and inference."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Mapping

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from feature_extraction import FEATURE_COLUMNS  # noqa: E402


class FeatureSubsetSelector(BaseEstimator, TransformerMixin):
    """Selects a fixed subset of column indices cleanly inside a scikit-learn Pipeline."""

    def __init__(self, feature_indices: list[int] | None = None) -> None:
        self.feature_indices = feature_indices

    def fit(self, X: Any, y: Any = None) -> "FeatureSubsetSelector":
        arr = np.asarray(X, dtype=float)
        self.n_features_in_ = int(arr.shape[1]) if arr.ndim == 2 else 0
        return self

    def transform(self, X: Any) -> np.ndarray:
        arr = np.asarray(X, dtype=float)
        if self.feature_indices is None:
            return arr
        return arr[:, self.feature_indices]


def sanitize_feature_frame(df: pd.DataFrame) -> pd.DataFrame:
    """Enforce canonical feature ordering and clean invalid numeric values."""
    missing = [col for col in FEATURE_COLUMNS if col not in df.columns]
    if missing:
        raise ValueError(f"Missing required feature columns: {missing}")

    ordered = df[FEATURE_COLUMNS].copy()
    for col in FEATURE_COLUMNS:
        ordered[col] = pd.to_numeric(ordered[col], errors="coerce")
    ordered = ordered.replace([np.inf, -np.inf], np.nan)
    return ordered


def features_dict_to_frame(features: Mapping[str, float | int]) -> pd.DataFrame:
    """Convert a single feature dictionary into an ordered single-row DataFrame."""
    row = {col: features.get(col, np.nan) for col in FEATURE_COLUMNS}
    return sanitize_feature_frame(pd.DataFrame([row]))


def build_preprocessor(
    scale_features: bool,
    feature_indices: list[int] | None = None,
) -> Pipeline:
    """Create preprocessing pipeline with optional feature pruning and linear-model scaling."""
    steps: list[tuple[str, object]] = [
        ("imputer", SimpleImputer(strategy="median")),
    ]
    if feature_indices is not None:
        steps.append(("selector", FeatureSubsetSelector(feature_indices)))
    if scale_features:
        steps.append(("scaler", StandardScaler()))
    return Pipeline(steps=steps)
