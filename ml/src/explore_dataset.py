"""Reproducible Exploratory Data Analysis (EDA) for the UCI SMS Spam Collection.

Reads the original tab-separated dataset in read-only mode, validates line
structure without silently skipping malformed records, computes summary
statistics, and saves human-readable, JSON, and visual outputs.
"""

from __future__ import annotations

import csv
import json
import os
import tempfile
from pathlib import Path

# Ensure matplotlib uses a writable config/cache directory and non-interactive backend.
os.environ.setdefault(
    "MPLCONFIGDIR", str(Path(tempfile.gettempdir()) / "matplotlib-cache")
)

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

ML_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATASET_PATH = (
    ML_ROOT / "data" / "raw" / "uci_sms_spam_collection" / "SMSSpamCollection"
)
DEFAULT_OUTPUT_DIR = ML_ROOT / "outputs" / "eda"


def inspect_raw_lines(dataset_path: Path) -> dict:
    """Inspect raw file lines for tab-separation issues before pandas parsing."""
    with dataset_path.open("r", encoding="utf-8", errors="replace") as handle:
        lines = handle.readlines()

    missing_tab_lines = [idx + 1 for idx, line in enumerate(lines) if "\t" not in line]
    extra_tab_lines = [
        idx + 1 for idx, line in enumerate(lines) if line.count("\t") > 1
    ]

    return {
        "raw_line_count": len(lines),
        "missing_tab_line_numbers": missing_tab_lines,
        "extra_tab_line_numbers": extra_tab_lines,
        "parsing_issues_found": bool(missing_tab_lines or extra_tab_lines),
    }


def load_dataset(dataset_path: Path) -> tuple[pd.DataFrame, dict]:
    """Load the raw tab-separated SMS dataset without modifying or skipping rows."""
    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    parsing_report = inspect_raw_lines(dataset_path)
    if parsing_report["parsing_issues_found"]:
        raise ValueError(
            "Malformed lines detected in raw dataset: "
            f"missing_tab={parsing_report['missing_tab_line_numbers']}, "
            f"extra_tab={parsing_report['extra_tab_line_numbers']}"
        )

    df = pd.read_csv(
        dataset_path,
        sep="\t",
        header=None,
        names=["label", "message"],
        quoting=csv.QUOTE_NONE,
        keep_default_na=False,
        encoding="utf-8",
    )

    parsing_report["loaded_record_count"] = int(len(df))
    if parsing_report["loaded_record_count"] != parsing_report["raw_line_count"]:
        raise ValueError(
            "Row count mismatch between raw lines "
            f"({parsing_report['raw_line_count']}) and loaded DataFrame "
            f"({parsing_report['loaded_record_count']})."
        )

    return df, parsing_report


def _length_stats(series: pd.Series) -> dict:
    """Compute min, max, mean, and median for a numeric series."""
    return {
        "min": int(series.min()),
        "max": int(series.max()),
        "mean": round(float(series.mean()), 2),
        "median": round(float(series.median()), 2),
    }


def compute_eda_summary(df: pd.DataFrame, parsing_report: dict) -> dict:
    """Compute label distribution, data-quality checks, and length statistics."""
    total_records = int(len(df))

    label_counts = df["label"].value_counts()
    label_distribution = {
        str(label): {
            "count": int(count),
            "percentage": round((int(count) / total_records) * 100, 2),
        }
        for label, count in label_counts.items()
    }

    empty_labels = int((df["label"].astype(str).str.strip() == "").sum())
    empty_messages = int((df["message"].astype(str).str.strip() == "").sum())

    duplicate_message_rows = int(df.duplicated(subset=["message"], keep="first").sum())
    exact_duplicate_rows = int(
        df.duplicated(subset=["label", "message"], keep="first").sum()
    )
    message_group_counts = df.groupby("message")["label"].nunique()
    conflicting_messages = message_group_counts[message_group_counts > 1]
    conflicting_label_details = [
        {
            "message": msg,
            "labels": sorted(df.loc[df["message"] == msg, "label"].unique().tolist()),
            "occurrences": int((df["message"] == msg).sum()),
        }
        for msg in conflicting_messages.index.tolist()
    ]

    unique_messages = int(df["message"].nunique())

    char_lengths = df["message"].str.len()
    word_counts = df["message"].str.split().str.len()

    by_class = {}
    for label in ["ham", "spam"]:
        mask = df["label"] == label
        by_class[label] = {
            "char_length": _length_stats(char_lengths[mask]),
            "word_count": _length_stats(word_counts[mask]),
        }

    return {
        "dataset_path": str(DEFAULT_DATASET_PATH.relative_to(ML_ROOT.parent)),
        "parsing": parsing_report,
        "total_records": total_records,
        "label_distribution": label_distribution,
        "data_quality": {
            "missing_or_empty_labels": empty_labels,
            "missing_or_empty_messages": empty_messages,
            "duplicate_message_rows": duplicate_message_rows,
            "exact_duplicate_label_message_rows": exact_duplicate_rows,
            "unique_messages": unique_messages,
            "conflicting_label_message_count": len(conflicting_label_details),
            "conflicting_label_examples": conflicting_label_details,
        },
        "char_length_overall": _length_stats(char_lengths),
        "word_count_overall": _length_stats(word_counts),
        "by_class": by_class,
    }


def sample_representative_examples(
    df: pd.DataFrame, per_class: int = 5, seed: int = 42
) -> dict[str, list[str]]:
    """Sample fixed-seed representative messages from each class."""
    examples: dict[str, list[str]] = {}
    for label in ["ham", "spam"]:
        subset = df.loc[df["label"] == label, "message"]
        sampled = subset.sample(n=min(per_class, len(subset)), random_state=seed)
        examples[label] = sampled.tolist()
    return examples


def generate_visualizations(df: pd.DataFrame, output_dir: Path) -> list[Path]:
    """Generate and save class distribution and message-length plots."""
    sns.set_theme(style="whitegrid")
    plot_df = df.copy()
    plot_df["char_length"] = plot_df["message"].str.len()

    # 1. Class distribution
    fig, ax = plt.subplots(figsize=(6.5, 4.5))
    order = ["ham", "spam"]
    counts = plot_df["label"].value_counts().reindex(order)
    palette = {"ham": "#237D78", "spam": "#E6AD58"}
    bars = ax.bar(
        counts.index,
        counts.values,
        color=[palette[lbl] for lbl in counts.index],
        edgecolor="#26383A",
        linewidth=0.8,
    )
    total = len(plot_df)
    for bar, count in zip(bars, counts.values):
        pct = (count / total) * 100
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            bar.get_height() + 60,
            f"{count:,} ({pct:.2f}%)",
            ha="center",
            va="bottom",
            fontsize=10,
            color="#26383A",
            fontweight="bold",
        )
    ax.set_title("UCI SMS Spam Collection — Class Distribution", fontsize=12, pad=12)
    ax.set_xlabel("Class Label", fontsize=10)
    ax.set_ylabel("Number of Messages", fontsize=10)
    ax.set_ylim(0, counts.max() * 1.15)
    fig.tight_layout()
    class_dist_path = output_dir / "class_distribution.png"
    fig.savefig(class_dist_path, dpi=150)
    plt.close(fig)

    # 2. Message-length distribution by class
    fig, ax = plt.subplots(figsize=(8, 4.8))
    sns.histplot(
        data=plot_df,
        x="char_length",
        hue="label",
        hue_order=["ham", "spam"],
        palette=palette,
        bins=50,
        alpha=0.55,
        element="step",
        ax=ax,
    )
    for label, color in [("ham", "#123F46"), ("spam", "#B45309")]:
        med = plot_df.loc[plot_df["label"] == label, "char_length"].median()
        ax.axvline(
            med,
            color=color,
            linestyle="--",
            linewidth=1.4,
            label=f"{label} median ({med:.0f} chars)",
        )
    ax.set_title(
        "Message Character Length Distribution by Class", fontsize=12, pad=12
    )
    ax.set_xlabel("Message Length (characters)", fontsize=10)
    ax.set_ylabel("Message Count", fontsize=10)
    ax.legend()
    fig.tight_layout()
    length_dist_path = output_dir / "message_length_distribution.png"
    fig.savefig(length_dist_path, dpi=150)
    plt.close(fig)

    return [class_dist_path, length_dist_path]


def format_human_summary(summary: dict, examples: dict[str, list[str]]) -> str:
    """Format a readable plain-text EDA report."""
    lines = [
        "UCI SMS Spam Collection — Exploratory Data Analysis",
        "=" * 54,
        f"Dataset: {summary['dataset_path']}",
        f"Raw lines: {summary['parsing']['raw_line_count']}",
        f"Loaded records: {summary['total_records']}",
        f"Parsing issues found: {summary['parsing']['parsing_issues_found']}",
        "",
        "Class Distribution:",
    ]
    for label, stats in summary["label_distribution"].items():
        lines.append(f"  - {label}: {stats['count']} ({stats['percentage']}%)")

    dq = summary["data_quality"]
    lines.extend(
        [
            "",
            "Data Quality:",
            f"  - Missing/empty labels: {dq['missing_or_empty_labels']}",
            f"  - Missing/empty messages: {dq['missing_or_empty_messages']}",
            f"  - Unique messages: {dq['unique_messages']}",
            f"  - Duplicate message rows (extra occurrences): {dq['duplicate_message_rows']}",
            f"  - Exact (label, message) duplicate rows: {dq['exact_duplicate_label_message_rows']}",
            f"  - Messages with conflicting labels: {dq['conflicting_label_message_count']}",
        ]
    )

    lines.extend(
        [
            "",
            "Overall Character Length:",
            f"  - {summary['char_length_overall']}",
            "Overall Word Count:",
            f"  - {summary['word_count_overall']}",
            "",
            "By-Class Statistics:",
        ]
    )
    for label, stats in summary["by_class"].items():
        lines.append(f"  - {label} char_length: {stats['char_length']}")
        lines.append(f"  - {label} word_count: {stats['word_count']}")

    lines.extend(["", "Representative Examples (5 per class):"])
    for label, msgs in examples.items():
        lines.append(f"  [{label}]")
        for idx, msg in enumerate(msgs, start=1):
            preview = msg if len(msg) <= 140 else f"{msg[:137]}..."
            lines.append(f"    {idx}. {preview}")

    return "\n".join(lines) + "\n"


def run_eda(
    dataset_path: Path = DEFAULT_DATASET_PATH,
    output_dir: Path = DEFAULT_OUTPUT_DIR,
) -> dict:
    """Execute the full read-only EDA pipeline and write outputs."""
    output_dir.mkdir(parents=True, exist_ok=True)
    df, parsing_report = load_dataset(dataset_path)
    summary = compute_eda_summary(df, parsing_report)
    examples = sample_representative_examples(df)

    generate_visualizations(df, output_dir)

    json_path = output_dir / "eda_summary.json"
    txt_path = output_dir / "eda_summary.txt"

    payload = {**summary, "representative_examples": examples}
    json_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    human_text = format_human_summary(summary, examples)
    txt_path.write_text(human_text, encoding="utf-8")
    print(human_text)
    return payload


if __name__ == "__main__":
    run_eda()
