#!/usr/bin/env python3
"""
Extract 30 static software design & architecture metrics across 45+ programming languages
and save to features.csv.

Usage:
    python extract_features.py
    python extract_features.py -i code_samples -l labels.csv -o features.csv
    python extract_features.py --rebuild
"""

from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd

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
from .generic_extractor import extract_generic_metrics
from .js_ts_extractor import extract_js_ts_metrics
from .language_detector import detect_extension
from .polyglot_ast_extractor import extract_polyglot_ast_metrics
from .python_extractor import extract_python_metrics


def _resolve_extension(filename_or_ext: str) -> str:
    raw = (filename_or_ext or "").strip()
    if not raw:
        raise ValueError("A filename or file extension is required.")
    ext = raw.lower() if (raw.startswith(".") and "/" not in raw and "\\" not in raw) else Path(raw).suffix.lower()
    if not ext:
        raise ValueError("A file extension is required to extract metrics.")
    if ext in NON_CODE_EXTENSIONS:
        raise ValueError(f"Unsupported non-code file extension '{ext}'.")
    return ext


def extract_features_from_source(source: str, filename_or_ext: str) -> dict[str, float | int]:
    """Extract the 30 ordered SDA/SOLID features from in-memory source code in any language."""
    if not isinstance(source, str) or not source.strip():
        raise ValueError("Source code must be a non-empty string.")
    ext = _resolve_extension(filename_or_ext)
    virtual_name = f"source{ext}"
    meta = LANGUAGE_REGISTRY.get(ext)
    family = meta["family"] if meta else "generic"

    if family == "js_ts":
        return extract_js_ts_metrics(source, ext, virtual_name)
    if family == "python":
        return extract_python_metrics(source, virtual_name)
    if family in ("c", "cpp", "java", "csharp", "go", "rust", "php", "ruby", "kotlin", "bash"):
        return extract_polyglot_ast_metrics(source, ext, virtual_name)
    return extract_generic_metrics(source, ext, virtual_name)


def analyze_file(path: Path) -> dict[str, float | int]:
    source = path.read_text(encoding="utf8", errors="ignore")
    ext = _resolve_extension(path.suffix)
    meta = LANGUAGE_REGISTRY.get(ext)
    family = meta["family"] if meta else "generic"
    if family == "js_ts":
        return extract_js_ts_metrics(source, ext, str(path))
    if family == "python":
        return extract_python_metrics(source, str(path))
    if family in ("c", "cpp", "java", "csharp", "go", "rust", "php", "ruby", "kotlin", "bash"):
        return extract_polyglot_ast_metrics(source, ext, str(path))
    return extract_generic_metrics(source, ext, str(path))


def main() -> None:
    ap = argparse.ArgumentParser(description="Extract 30 multi-language SDA/SOLID code features")
    ap.add_argument("-i", "--input", default="code_samples", help="folder with code files")
    ap.add_argument("-o", "--output", default="features.csv", help="output CSV path")
    ap.add_argument("-l", "--labels", default="labels.csv", help="labels file (sample_id,is_structured)")
    ap.add_argument("--rebuild", action="store_true", help="ignore existing features and re-analyse every file")
    args = ap.parse_args()

    folder = Path(args.input)
    if not folder.is_dir():
        raise SystemExit(f"Folder not found: {folder.resolve()}")
    files = sorted(p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in ALLOWED_EXT)

    features_csv = Path(args.output).with_suffix(".csv")
    labels_path = Path(args.labels)

    if features_csv.exists() and not args.rebuild:
        old = pd.read_csv(features_csv, dtype={"sample_id": str}).drop(columns=[TARGET], errors="ignore")
    else:
        old = pd.DataFrame(columns=["sample_id"] + FEATURES)
    done = set(old["sample_id"])

    rows = []
    seen_new = set()
    for p in files:
        if p.stem in done or p.stem in seen_new:
            continue
        try:
            rows.append({"sample_id": p.stem, **analyze_file(p)})
            seen_new.add(p.stem)
        except Exception as e:
            print(f"[WARN] {p.name}: {e}")
    if not rows:
        print("No new files found." if len(old) else f"No supported code files found in {folder}")
        return

    new_df = pd.DataFrame(rows)
    df = pd.concat([old, new_df], ignore_index=True) if not old.empty else new_df

    if labels_path.exists():
        labels = pd.read_csv(labels_path, dtype={"sample_id": str})
    else:
        labels = pd.DataFrame(columns=["sample_id", TARGET])
    new_ids = [i for i in df["sample_id"] if i not in set(labels["sample_id"])]
    if new_ids:
        labels = pd.concat([labels, pd.DataFrame({"sample_id": new_ids, TARGET: pd.NA})], ignore_index=True)
        labels.to_csv(labels_path, index=False)

    df = df.merge(labels[["sample_id", TARGET]].drop_duplicates("sample_id"), on="sample_id", how="left")
    df.to_csv(features_csv, index=False)
    print(f"Saved {len(df)} rows ({len(rows)} new) across {len(FEATURE_COLUMNS)} features -> {features_csv}")


if __name__ == "__main__":
    main()
