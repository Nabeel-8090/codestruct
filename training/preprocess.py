"""Shared preprocessing utilities for training and production inference."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Mapping

import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from feature_extraction import FEATURE_COLUMNS  # noqa: E402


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


def build_preprocessor(scale_features: bool) -> Pipeline:
    """Create preprocessing pipeline; scaling is enabled only for linear models."""
    steps: list[tuple[str, object]] = [
        ("imputer", SimpleImputer(strategy="median")),
    ]
    if scale_features:
        steps.append(("scaler", StandardScaler()))
    return Pipeline(steps=steps)
