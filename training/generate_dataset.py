#!/usr/bin/env python3
"""
Reproducible generator for the 2,000-sample multi-language CodeStruct SDA/SOLID corpus.

Balances:
  - 1,000 Structured (is_structured=1) and 1,000 Unstructured (is_structured=0)
  - 800 JS/JSX/TS/TSX (200 each) + 1,200 Python/C/C++/Java/Go/Rust/C#/PHP/Ruby
  - Every file syntax-validated with stdlib ast.parse (Python) or Tree-sitter (others)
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
from training.gen_polyglot import POLYGLOT_PLAN  # noqa: E402

SAMPLES_DIR = ROOT_DIR / "feature_extraction" / "code_samples"
LABELS_PATH = ROOT_DIR / "feature_extraction" / "labels.csv"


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


def _load_existing_js_ts_samples() -> list[tuple[str, str, int]]:
    """Keep 800 balanced JS/JSX/TS/TSX samples (100 S + 100 U per ext) from the verified v2 corpus."""
    labels_df = pd.read_csv(LABELS_PATH, dtype={"sample_id": str})
    label_map = dict(zip(labels_df["sample_id"], labels_df[TARGET].astype(int)))

    buckets: dict[tuple[str, int], list[tuple[str, str, int]]] = {}
    for p in sorted(SAMPLES_DIR.iterdir()):
        if not p.is_file() or not p.name.startswith("sample_") or p.suffix.lower() not in {".js", ".jsx", ".ts", ".tsx"}:
            continue
        lbl = label_map.get(p.stem)
        if lbl is None:
            continue
        key = (p.suffix.lower(), lbl)
        buckets.setdefault(key, []).append((p.suffix.lower(), p.read_text(encoding="utf-8"), lbl))

    rng = random.Random(42)
    selected: list[tuple[str, str, int]] = []
    for ext in (".js", ".jsx", ".ts", ".tsx"):
        for lbl in (1, 0):
            items = buckets.get((ext, lbl), [])
            if len(items) < 100:
                raise RuntimeError(f"Expected >= 100 existing {ext} label={lbl} samples, found {len(items)}")
            rng.shuffle(items)
            selected.extend(items[:100])
    return selected


def generate(seed: int = 42) -> None:
    rng = random.Random(seed)
    SAMPLES_DIR.mkdir(parents=True, exist_ok=True)

    # Snapshot 800 balanced JS/JSX/TS/TSX samples from v2 corpus before replacing files
    js_ts_items = _load_existing_js_ts_samples()

    removed = 0
    for p in list(SAMPLES_DIR.iterdir()):
        if p.is_file() and p.name.startswith("sample_") and p.suffix.lower() in ALLOWED_EXT:
            p.unlink()
            removed += 1

    records: list[tuple[str, str, int]] = []
    counter = 0

    for ext, source, lbl in js_ts_items:
        counter += 1
        sid = f"sample_{counter:04d}"
        _validate_source(source, ext, sid)
        (SAMPLES_DIR / f"{sid}{ext}").write_text(source, encoding="utf-8")
        records.append((sid, ext, lbl))

    for ext, count_each, gen_s, gen_u in POLYGLOT_PLAN:
        for lbl, gen_fn in ((1, gen_s), (0, gen_u)):
            for _ in range(count_each):
                counter += 1
                sid = f"sample_{counter:04d}"
                source = gen_fn(rng, counter)
                _validate_source(source, ext, f"{sid}:{lbl}")
                (SAMPLES_DIR / f"{sid}{ext}").write_text(source, encoding="utf-8")
                records.append((sid, ext, lbl))

    labels_df = pd.DataFrame([{"sample_id": sid, TARGET: lbl} for sid, _, lbl in records])
    labels_df.to_csv(LABELS_PATH, index=False)

    ext_summary = pd.Series([ext for _, ext, _ in records]).value_counts().sort_index().to_dict()
    lbl_summary = pd.Series([lbl for _, _, lbl in records]).value_counts().sort_index().to_dict()
    print(f"Removed {removed} old sample files.")
    print(f"Generated {len(records)} syntactically valid multi-language samples (0 parse errors).")
    print(f"Labels: {lbl_summary}")
    print(f"Extensions: {ext_summary}")
    print(f"Saved labels -> {LABELS_PATH}")


if __name__ == "__main__":
    generate()
