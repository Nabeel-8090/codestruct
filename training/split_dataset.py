"""Create reproducible stratified 140/30/30 dataset splits without data leakage."""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

import pandas as pd
from sklearn.model_selection import train_test_split

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from feature_extraction import FEATURE_COLUMNS, TARGET  # noqa: E402

RAW_FEATURES_PATH = ROOT_DIR / "feature_extraction" / "features.csv"
RAW_LABELS_PATH = ROOT_DIR / "feature_extraction" / "labels.csv"
PROCESSED_DIR = ROOT_DIR / "dataset" / "processed"
SPLITS_DIR = ROOT_DIR / "dataset" / "splits"

RANDOM_STATE = 42


def create_splits() -> dict[str, int]:
    """Copy processed dataset files and generate 350/75/75 stratified splits."""
    if not RAW_FEATURES_PATH.exists():
        raise FileNotFoundError(f"Missing dataset file: {RAW_FEATURES_PATH}")
    if not RAW_LABELS_PATH.exists():
        raise FileNotFoundError(f"Missing labels file: {RAW_LABELS_PATH}")

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    SPLITS_DIR.mkdir(parents=True, exist_ok=True)

    shutil.copy2(RAW_FEATURES_PATH, PROCESSED_DIR / "features.csv")
    shutil.copy2(RAW_LABELS_PATH, PROCESSED_DIR / "labels.csv")

    df = pd.read_csv(PROCESSED_DIR / "features.csv", dtype={"sample_id": str})
    expected_cols = ["sample_id", *FEATURE_COLUMNS, TARGET]
    missing = [col for col in expected_cols if col not in df.columns]
    if missing:
        raise ValueError(f"Dataset is missing expected columns: {missing}")

    df = df[expected_cols].copy()
    if len(df) < 10:
        raise ValueError(f"Expected at least 10 records in dataset to split, found {len(df)}.")
    if df[TARGET].isna().any():
        raise ValueError("Dataset contains missing target labels.")

    df[TARGET] = df[TARGET].astype(int)

    train_df, temp_df = train_test_split(
        df,
        train_size=0.70,
        stratify=df[TARGET],
        random_state=RANDOM_STATE,
    )
    val_df, test_df = train_test_split(
        temp_df,
        test_size=0.50,
        stratify=temp_df[TARGET],
        random_state=RANDOM_STATE,
    )

    train_ids = set(train_df["sample_id"])
    val_ids = set(val_df["sample_id"])
    test_ids = set(test_df["sample_id"])
    if (train_ids & val_ids) or (train_ids & test_ids) or (val_ids & test_ids):
        raise AssertionError("Data leakage detected: overlapping sample_ids across splits.")

    train_df.to_csv(SPLITS_DIR / "train.csv", index=False)
    val_df.to_csv(SPLITS_DIR / "validation.csv", index=False)
    test_df.to_csv(SPLITS_DIR / "test.csv", index=False)

    return {
        "total": len(df),
        "train": len(train_df),
        "validation": len(val_df),
        "test": len(test_df),
        "train_positive": int(train_df[TARGET].sum()),
        "validation_positive": int(val_df[TARGET].sum()),
        "test_positive": int(test_df[TARGET].sum()),
    }


if __name__ == "__main__":
    summary = create_splits()
    print("Created stratified dataset splits:")
    for key, val in summary.items():
        print(f"  {key}: {val}")
