"""Reusable multi-language feature extraction interface for CodeStruct."""

from .constants import (
    ALLOWED_EXT,
    FEATURE_COLUMNS,
    FEATURES,
    LANGUAGE_REGISTRY,
    NON_CODE_EXTENSIONS,
    TARGET,
    get_language_name,
    is_code_extension,
)
from .extract_features import analyze_file, extract_features_from_source
from .language_detector import detect_extension

__all__ = [
    "ALLOWED_EXT",
    "FEATURE_COLUMNS",
    "FEATURES",
    "LANGUAGE_REGISTRY",
    "NON_CODE_EXTENSIONS",
    "TARGET",
    "analyze_file",
    "detect_extension",
    "extract_features_from_source",
    "get_language_name",
    "is_code_extension",
]
