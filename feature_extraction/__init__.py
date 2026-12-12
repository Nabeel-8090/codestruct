"""Reusable feature extraction interface for CodeStruct."""

from .extract_features import (
    ALLOWED_EXT,
    FEATURE_COLUMNS,
    FEATURES,
    TARGET,
    analyze_file,
    detect_extension,
    extract_features_from_source,
)

__all__ = [
    "ALLOWED_EXT",
    "FEATURE_COLUMNS",
    "FEATURES",
    "TARGET",
    "analyze_file",
    "detect_extension",
    "extract_features_from_source",
]
