"""Backend configuration and configurable SDA/SOLID heuristic thresholds."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from feature_extraction import ALLOWED_EXT, NON_CODE_EXTENSIONS

ROOT_DIR = Path(__file__).resolve().parents[3]
MODELS_DIR = Path(os.getenv("CODESTRUCT_MODELS_DIR", ROOT_DIR / "models"))
METADATA_PATH = MODELS_DIR / "metadata.json"

ALLOWED_EXTENSIONS = ALLOWED_EXT
REJECTED_EXTENSIONS = NON_CODE_EXTENSIONS
MAX_CODE_BYTES = int(os.getenv("CODESTRUCT_MAX_CODE_BYTES", str(512 * 1024)))  # 512 KB

MIN_FLAG_THRESHOLD = 0.10
MAX_FLAG_THRESHOLD = 0.95
DEFAULT_FLAG_THRESHOLD = min(
    MAX_FLAG_THRESHOLD,
    max(MIN_FLAG_THRESHOLD, float(os.getenv("CODESTRUCT_FLAG_THRESHOLD", "0.60"))),
)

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


# Heuristic guidelines for surface-level SDA/SOLID structural indicators.
# Surfaced ONLY when the ML model flags a file as Unstructured.
ISSUE_THRESHOLDS: dict[str, ThresholdRule] = {
    "max_cyclomatic_complexity": ThresholdRule(warn=12.0, high=20.0),
    "avg_cyclomatic_complexity": ThresholdRule(warn=6.0, high=10.0),
    "max_function_length": ThresholdRule(warn=60.0, high=100.0),
    "avg_function_length": ThresholdRule(warn=30.0, high=50.0),
    "max_nesting_depth": ThresholdRule(warn=4.0, high=5.0),
    "avg_nesting_depth": ThresholdRule(warn=2.5, high=3.5),
    "callback_nesting_depth": ThresholdRule(warn=3.0, high=4.0),
    "avg_params_per_function": ThresholdRule(warn=3.5, high=5.0),
    "efferent_coupling": ThresholdRule(warn=10.0, high=16.0),
    "external_dependency_count": ThresholdRule(warn=7.0, high=12.0),
    "law_of_demeter_violations": ThresholdRule(warn=3.0, high=6.0),
    "global_mutable_state_count": ThresholdRule(warn=2.0, high=5.0),
    "max_lcom": ThresholdRule(warn=3.0, high=5.0),
    "state_and_effect_count": ThresholdRule(warn=8.0, high=12.0),
    "max_methods_per_class": ThresholdRule(warn=8.0, high=12.0),
    "concern_layer_count": ThresholdRule(warn=3.0, high=4.0),
    "ocp_switch_typecheck_count": ThresholdRule(warn=4.0, high=8.0),
    "lsp_violation_count": ThresholdRule(warn=1.0, high=2.0),
    "isp_max_interface_members": ThresholdRule(warn=8.0, high=12.0),
    "dip_concrete_instantiation_count": ThresholdRule(warn=2.0, high=4.0),
    "duplicate_code_ratio": ThresholdRule(warn=0.08, high=0.18),
    "antipattern_signal_count": ThresholdRule(warn=2.0, high=4.0),
}
