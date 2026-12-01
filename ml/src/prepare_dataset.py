"""Leakage-safe dataset preparation and stratified splitting for UCI SMS Spam Collection.

Loads the original read-only dataset, validates labels and message integrity,
removes exact (label, message) duplicates, and creates reproducible 70/15/15
stratified train, validation, and test CSVs.
"""

from __future__ import annotations

import json
from pathlib import Path

import pandas as pd
from sklearn.model_selection import train_test_split

from explore_dataset import DEFAULT_DATASET_PATH, ML_ROOT, load_dataset

DEFAULT_PROCESSED_DIR = ML_ROOT / "data" / "processed"
DEFAULT_SUMMARY_PATH = ML_ROOT / "outputs" / "eda" / "split_summary.json"
EXPECTED_LABELS = {"ham", "spam"}
RANDOM_SEED = 42
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15


def validate_dataset(df: pd.DataFrame) -> dict:
    """Validate expected labels, non-empty fields, and absence of label conflicts."""
    observed_labels = set(df["label"].astype(str).unique())
    if observed_labels != EXPECTED_LABELS:
        raise ValueError(
            f"Unexpected label set {observed_labels}; expected {EXPECTED_LABELS}."
        )

    empty_labels = int((df["label"].astype(str).str.strip() == "").sum())
    empty_messages = int((df["message"].astype(str).str.strip() == "").sum())
    if empty_labels > 0 or empty_messages > 0:
        raise ValueError(
            f"Found empty values: labels={empty_labels}, messages={empty_messages}."
        )

    conflicting_count = int((df.groupby("message")["label"].nunique() > 1).sum())
    if conflicting_count > 0:
        raise ValueError(
            f"Found {conflicting_count} messages appearing under conflicting labels."
        )

    return {
        "expected_labels_valid": True,
        "observed_labels": sorted(observed_labels),
        "missing_or_empty_labels": empty_labels,
        "missing_or_empty_messages": empty_messages,
        "conflicting_label_messages": conflicting_count,
    }


def class_distribution(df: pd.DataFrame) -> dict:
    """Compute counts and percentages for ham and spam in a DataFrame."""
    total = len(df)
    counts = df["label"].value_counts()
    return {
        label: {
            "count": int(counts.get(label, 0)),
            "percentage": round((int(counts.get(label, 0)) / total) * 100, 2)
            if total > 0
            else 0.0,
        }
        for label in ["ham", "spam"]
    }


def prepare_splits(
    dataset_path: Path = DEFAULT_DATASET_PATH,
    processed_dir: Path = DEFAULT_PROCESSED_DIR,
    summary_path: Path = DEFAULT_SUMMARY_PATH,
    seed: int = RANDOM_SEED,
) -> dict:
    """Deduplicate exact rows and write stratified 70/15/15 splits."""
    raw_df, _ = load_dataset(dataset_path)
    validation_report = validate_dataset(raw_df)

    original_count = int(len(raw_df))
    dedup_df = (
        raw_df[["label", "message"]]
        .drop_duplicates(subset=["label", "message"], keep="first")
        .reset_index(drop=True)
    )
    dedup_count = int(len(dedup_df))
    removed_duplicates = original_count - dedup_count

    train_df, temp_df = train_test_split(
        dedup_df,
        test_size=(VAL_RATIO + TEST_RATIO),
        stratify=dedup_df["label"],
        random_state=seed,
    )
    val_df, test_df = train_test_split(
        temp_df,
        test_size=TEST_RATIO / (VAL_RATIO + TEST_RATIO),
        stratify=temp_df["label"],
        random_state=seed,
    )

    train_df = train_df[["label", "message"]].reset_index(drop=True)
    val_df = val_df[["label", "message"]].reset_index(drop=True)
    test_df = test_df[["label", "message"]].reset_index(drop=True)

    train_msgs = set(train_df["message"])
    val_msgs = set(val_df["message"])
    test_msgs = set(test_df["message"])

    overlap_checks = {
        "train_validation_overlap": len(train_msgs & val_msgs),
        "train_test_overlap": len(train_msgs & test_msgs),
        "validation_test_overlap": len(val_msgs & test_msgs),
    }
    if any(overlap_checks.values()):
        raise RuntimeError(f"Message leakage detected across splits: {overlap_checks}")

    processed_dir.mkdir(parents=True, exist_ok=True)
    summary_path.parent.mkdir(parents=True, exist_ok=True)

    train_df.to_csv(processed_dir / "train.csv", index=False, encoding="utf-8")
    val_df.to_csv(processed_dir / "validation.csv", index=False, encoding="utf-8")
    test_df.to_csv(processed_dir / "test.csv", index=False, encoding="utf-8")

    summary = {
        "original_record_count": original_count,
        "deduplicated_record_count": dedup_count,
        "removed_duplicate_count": removed_duplicates,
        "overall_class_distribution_after_dedup": class_distribution(dedup_df),
        "split_config": {
            "random_seed": seed,
            "ratios": {
                "train": TRAIN_RATIO,
                "validation": VAL_RATIO,
                "test": TEST_RATIO,
            },
            "stratified": True,
        },
        "splits": {
            "train": {
                "record_count": int(len(train_df)),
                "class_distribution": class_distribution(train_df),
            },
            "validation": {
                "record_count": int(len(val_df)),
                "class_distribution": class_distribution(val_df),
            },
            "test": {
                "record_count": int(len(test_df)),
                "class_distribution": class_distribution(test_df),
            },
        },
        "verification": {
            "label_validation": validation_report,
            "duplicate_overlap_checks": overlap_checks,
            "leakage_free": all(v == 0 for v in overlap_checks.values()),
        },
    }

    summary_path.write_text(
        json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(json.dumps(summary, indent=2, ensure_ascii=False))
    return summary


if __name__ == "__main__":
    prepare_splits()
