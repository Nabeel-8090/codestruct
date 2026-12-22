#!/usr/bin/env python3
"""
Self-contained generator for the v4.0.0 shortcut-free multi-language CodeStruct corpus.

Balances:
  - 50% Structured (is_structured=1) and 50% Unstructured (is_structured=0)
  - 800 JS/JSX/TS/TSX (training/gen_jsts.py) + 1,740 polyglot samples (training/gen_polyglot.py)
  - Disjoint real repository modules paired with real-style unstructured negatives (zero benchmark leakage!)
  - Every sample syntax-validated with ast.parse (Python) or Tree-sitter (all other 12 extensions)
"""

from __future__ import annotations

import ast
import random
import sys
from pathlib import Path

import pandas as pd

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from feature_extraction.constants import ALLOWED_EXT, LANGUAGE_REGISTRY, TARGET  # noqa: E402
from feature_extraction.js_ts_extractor import PARSERS as JS_TS_PARSERS  # noqa: E402
from feature_extraction.polyglot_ast_extractor import _load_parser  # noqa: E402
from training.gen_jsts import JSTS_PLAN  # noqa: E402
from training.gen_polyglot import POLYGLOT_PLAN, gen_py_unstructured  # noqa: E402
from training.gen_jsts import gen_js_ts_unstructured  # noqa: E402

SAMPLES_DIR = ROOT_DIR / "feature_extraction" / "code_samples"
LABELS_PATH = ROOT_DIR / "feature_extraction" / "labels.csv"

# Strictly disjoint clean repo source files (ZERO overlap with testing/real_world_benchmark,
# model_service.py, analysis.py, testing/*, experiment/*, App.tsx, HeroConstellation3D.tsx)
CLEAN_REPO_FILES = [
    "backend/app/main.py",
    "backend/app/core/config.py",
    "feature_extraction/__init__.py",
    "feature_extraction/extract_features.py",
    "feature_extraction/language_detector.py",
    "training/preprocess.py",
    "training/split_dataset.py",
    "training/evaluate.py",
    "frontend/src/components/CopyCodeBlock.tsx",
    "frontend/src/components/Header.tsx",
    "frontend/src/components/HomePage.tsx",
    "frontend/src/components/IdeConnectPage.tsx",
    "frontend/src/components/IdeSetupCard.tsx",
    "frontend/src/components/IssuesPanel.tsx",
    "frontend/src/components/MetricsGrid.tsx",
    "frontend/src/components/ModelIdleCard.tsx",
    "frontend/src/components/ModelSelector.tsx",
    "frontend/src/components/ResultsDashboard.tsx",
    "frontend/src/components/SidebarNav.tsx",
    "frontend/src/components/ThresholdControl.tsx",
    "frontend/src/services/api.ts",
    "frontend/src/types/api.ts",
    "frontend/src/types/routes.ts",
    "frontend/src/main.tsx",
]

FORBIDDEN_LEAK_SUBSTRINGS = (
    "real_world_benchmark",
    "model_service.py",
    "analysis.py",
    "DashboardPage.tsx",
    "OverviewSection.tsx",
    "UnstructuredDemo.ts",
    "CreativeDashboard.tsx",
    "messy_demo.js",
    "unstructured_demo.js",
)


def _validate_source(source: str, ext: str, label: str) -> None:
    if ext == ".py":
        ast.parse(source)
        return
    if ext in JS_TS_PARSERS:
        root = JS_TS_PARSERS[ext].parse(source.encode("utf8")).root_node
        if root.has_error:
            raise ValueError(f"Tree-sitter parse error in {label} ({ext}):\n{source[:300]}")
        return
    fam = LANGUAGE_REGISTRY[ext]["family"]
    parser = _load_parser(fam)
    if parser is None:
        raise RuntimeError(f"Missing Tree-sitter parser for {ext} ({fam})")
    root = parser.parse(source.encode("utf8")).root_node
    if root.has_error:
        raise ValueError(f"Tree-sitter parse error in {label} ({ext}):\n{source[:300]}")


def generate(seed: int = 42) -> None:
    rng = random.Random(seed)
    SAMPLES_DIR.mkdir(parents=True, exist_ok=True)

    # Assert zero leakage in curated repo files
    for rel in CLEAN_REPO_FILES:
        if any(bad in rel for bad in FORBIDDEN_LEAK_SUBSTRINGS):
            raise RuntimeError(f"Data leakage guard triggered for {rel}")

    removed = 0
    for p in list(SAMPLES_DIR.iterdir()):
        if p.is_file() and p.name.startswith("sample_") and p.suffix.lower() in ALLOWED_EXT:
            p.unlink()
            removed += 1

    records: list[tuple[str, str, int]] = []
    counter = 0

    for ext, count_each, gen_s, gen_u in [*JSTS_PLAN, *POLYGLOT_PLAN]:
        for lbl, gen_fn in ((1, gen_s), (0, gen_u)):
            for _ in range(count_each):
                counter += 1
                sid = f"sample_{counter:04d}"
                source = gen_fn(rng, counter)
                _validate_source(source, ext, f"{sid}:{lbl}")
                (SAMPLES_DIR / f"{sid}{ext}").write_text(source, encoding="utf-8")
                records.append((sid, ext, lbl))

    # Add strictly disjoint real repo files (label=1) paired with equal count of messy modules (label=0)
    real_added = 0
    for rel in CLEAN_REPO_FILES:
        fp = ROOT_DIR / rel
        if not fp.is_file():
            continue
        ext = fp.suffix.lower()
        source = fp.read_text(encoding="utf-8")
        try:
            _validate_source(source, ext, rel)
        except Exception:
            continue
        counter += 1
        sid = f"sample_{counter:04d}"
        (SAMPLES_DIR / f"{sid}{ext}").write_text(source, encoding="utf-8")
        records.append((sid, ext, 1))
        real_added += 1

    for i in range(real_added):
        counter += 1
        sid = f"sample_{counter:04d}"
        if i % 2 == 0:
            ext = ".py"
            source = gen_py_unstructured(rng, counter)
        else:
            ext = ".ts"
            source = gen_js_ts_unstructured(rng, counter, True)
        _validate_source(source, ext, f"{sid}:paired_u")
        (SAMPLES_DIR / f"{sid}{ext}").write_text(source, encoding="utf-8")
        records.append((sid, ext, 0))

    labels_df = pd.DataFrame([{"sample_id": sid, TARGET: lbl} for sid, _, lbl in records])
    labels_df.to_csv(LABELS_PATH, index=False)

    ext_summary = pd.Series([ext for _, ext, _ in records]).value_counts().sort_index().to_dict()
    lbl_summary = pd.Series([lbl for _, _, lbl in records]).value_counts().sort_index().to_dict()
    print(f"Removed {removed} old sample files.")
    print(f"Generated {len(records)} syntactically valid multi-language samples ({real_added} real repo clean files, 0 parse errors).")
    print(f"Labels: {lbl_summary}")
    print(f"Extensions: {ext_summary}")
    print(f"Saved labels -> {LABELS_PATH}")


if __name__ == "__main__":
    generate()
