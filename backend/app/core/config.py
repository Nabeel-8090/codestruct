"""Backend configuration and configurable heuristic thresholds."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[3]
MODELS_DIR = Path(os.getenv("CODESTRUCT_MODELS_DIR", ROOT_DIR / "models"))
METADATA_PATH = MODELS_DIR / "metadata.json"

ALLOWED_EXTENSIONS = {".js", ".jsx", ".ts", ".tsx"}
MAX_CODE_BYTES = int(os.getenv("CODESTRUCT_MAX_CODE_BYTES", str(512 * 1024)))  # 512 KB

CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CODESTRUCT_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173,https://codestruct-eight.vercel.app",
    ).split(",")
    if origin.strip()
]


@dataclass(frozen=True)
class ThresholdRule:
    warn: float
    high: float


# Heuristic guidelines for surface-level structural indicators.
# These are configurable reference thresholds, not universal standards or ML explanations.
ISSUE_THRESHOLDS: dict[str, ThresholdRule] = {
    "max_cyclomatic_complexity": ThresholdRule(warn=12.0, high=20.0),
    "avg_cyclomatic_complexity": ThresholdRule(warn=6.0, high=10.0),
    "max_function_length": ThresholdRule(warn=60.0, high=100.0),
    "avg_function_length": ThresholdRule(warn=30.0, high=50.0),
    "max_nesting_depth": ThresholdRule(warn=4.0, high=5.0),
    "avg_nesting_depth": ThresholdRule(warn=2.5, high=3.5),
    "avg_params_per_function": ThresholdRule(warn=3.5, high=5.0),
    "max_lcom": ThresholdRule(warn=3.0, high=5.0),
    "duplicate_code_ratio": ThresholdRule(warn=0.08, high=0.18),
    "external_dependency_count": ThresholdRule(warn=8.0, high=15.0),
}
