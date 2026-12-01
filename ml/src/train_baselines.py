"""Baseline TF-IDF + classifier training and validation comparison.

Fits Multinomial Naive Bayes and Logistic Regression (default and
class_weight="balanced") strictly on train.csv, evaluates on validation.csv,
and saves fitted pipelines and comparison outputs. Never touches test.csv.
"""

from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path

os.environ.setdefault(
    "MPLCONFIGDIR", str(Path(tempfile.gettempdir()) / "matplotlib-cache")
)

import joblib
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

ML_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_TRAIN_PATH = ML_ROOT / "data" / "processed" / "train.csv"
DEFAULT_VAL_PATH = ML_ROOT / "data" / "processed" / "validation.csv"
DEFAULT_ARTIFACTS_DIR = ML_ROOT / "artifacts"
DEFAULT_OUTPUTS_DIR = ML_ROOT / "outputs" / "models"
LABELS = ["ham", "spam"]
RANDOM_SEED = 42


def build_pipeline(classifier) -> Pipeline:
    """Create a reusable TF-IDF + classifier Scikit-learn pipeline."""
    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words=None,
        ngram_range=(1, 2),
        min_df=2,
    )
    return Pipeline([("tfidf", vectorizer), ("classifier", classifier)])


def get_baseline_configs(seed: int = RANDOM_SEED) -> dict[str, dict]:
    """Return the baseline model configurations to train and compare."""
    return {
        "multinomial_nb": {
            "display_name": "Multinomial Naive Bayes",
            "artifact_name": "multinomial_nb_tfidf.joblib",
            "cm_filename": "cm_multinomial_nb.png",
            "classifier": MultinomialNB(),
        },
        "logistic_regression_default": {
            "display_name": "Logistic Regression (default)",
            "artifact_name": "logistic_regression_default_tfidf.joblib",
            "cm_filename": "cm_logistic_regression_default.png",
            "classifier": LogisticRegression(max_iter=1000, random_state=seed),
        },
        "logistic_regression_balanced": {
            "display_name": "Logistic Regression (class_weight=balanced)",
            "artifact_name": "logistic_regression_balanced_tfidf.joblib",
            "cm_filename": "cm_logistic_regression_balanced.png",
            "classifier": LogisticRegression(
                class_weight="balanced", max_iter=1000, random_state=seed
            ),
        },
    }


def evaluate_predictions(y_true, y_pred) -> dict:
    """Compute validation metrics, confusion matrix, and classification report."""
    cm = confusion_matrix(y_true, y_pred, labels=LABELS)
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "spam_precision": round(
            float(precision_score(y_true, y_pred, pos_label="spam", zero_division=0)),
            4,
        ),
        "spam_recall": round(
            float(recall_score(y_true, y_pred, pos_label="spam", zero_division=0)), 4
        ),
        "spam_f1": round(
            float(f1_score(y_true, y_pred, pos_label="spam", zero_division=0)), 4
        ),
        "macro_f1": round(float(f1_score(y_true, y_pred, average="macro")), 4),
        "confusion_matrix": {
            "labels": LABELS,
            "matrix": cm.tolist(),
        },
        "classification_report": classification_report(
            y_true, y_pred, labels=LABELS, digits=4, zero_division=0
        ),
    }


def save_confusion_matrix_plot(
    cm_matrix: list[list[int]], title: str, output_path: Path
) -> None:
    """Save a confusion matrix heatmap PNG."""
    fig, ax = plt.subplots(figsize=(5.2, 4.4))
    sns.heatmap(
        cm_matrix,
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=LABELS,
        yticklabels=LABELS,
        cbar=False,
        ax=ax,
    )
    ax.set_title(title, fontsize=11, pad=10)
    ax.set_xlabel("Predicted Label", fontsize=10)
    ax.set_ylabel("True Label", fontsize=10)
    fig.tight_layout()
    fig.savefig(output_path, dpi=150)
    plt.close(fig)


def format_comparison_report(results: dict, best_key: str) -> str:
    """Format a human-readable validation comparison report."""
    lines = [
        "Baseline Model Comparison (Validation Set)",
        "=" * 54,
        f"Training records: {results['train_record_count']}",
        f"Validation records: {results['validation_record_count']}",
        f"Best configuration (by spam F1): {results['models'][best_key]['display_name']}",
        "",
        "Summary Table:",
        f"{'Model':<44} {'Acc':>7} {'Prec':>7} {'Rec':>7} {'SpamF1':>7} {'MacroF1':>8}",
        "-" * 84,
    ]
    for key, info in results["models"].items():
        m = info["metrics"]
        lines.append(
            f"{info['display_name']:<44} "
            f"{m['accuracy']:>7.4f} "
            f"{m['spam_precision']:>7.4f} "
            f"{m['spam_recall']:>7.4f} "
            f"{m['spam_f1']:>7.4f} "
            f"{m['macro_f1']:>8.4f}"
        )

    lines.append("")
    for key, info in results["models"].items():
        m = info["metrics"]
        lines.extend(
            [
                f"--- {info['display_name']} ---",
                f"Artifact: {info['artifact_path']}",
                f"Confusion Matrix (rows=true {LABELS}, cols=pred {LABELS}): {m['confusion_matrix']['matrix']}",
                m["classification_report"],
            ]
        )

    return "\n".join(lines)


def train_and_evaluate(
    train_path: Path = DEFAULT_TRAIN_PATH,
    val_path: Path = DEFAULT_VAL_PATH,
    artifacts_dir: Path = DEFAULT_ARTIFACTS_DIR,
    outputs_dir: Path = DEFAULT_OUTPUTS_DIR,
) -> dict:
    """Fit all baseline pipelines on train.csv and evaluate on validation.csv."""
    train_df = pd.read_csv(train_path, encoding="utf-8")
    val_df = pd.read_csv(val_path, encoding="utf-8")

    X_train = train_df["message"].astype(str)
    y_train = train_df["label"].astype(str)
    X_val = val_df["message"].astype(str)
    y_val = val_df["label"].astype(str)

    artifacts_dir.mkdir(parents=True, exist_ok=True)
    outputs_dir.mkdir(parents=True, exist_ok=True)

    configs = get_baseline_configs()
    models_summary: dict[str, dict] = {}

    for key, cfg in configs.items():
        pipeline = build_pipeline(cfg["classifier"])
        pipeline.fit(X_train, y_train)

        y_pred = pipeline.predict(X_val)
        metrics = evaluate_predictions(y_val, y_pred)

        artifact_path = artifacts_dir / cfg["artifact_name"]
        joblib.dump(pipeline, artifact_path)

        cm_path = outputs_dir / cfg["cm_filename"]
        save_confusion_matrix_plot(
            metrics["confusion_matrix"]["matrix"],
            f"Validation CM — {cfg['display_name']}",
            cm_path,
        )

        models_summary[key] = {
            "display_name": cfg["display_name"],
            "artifact_path": str(artifact_path.relative_to(ML_ROOT.parent)),
            "confusion_matrix_plot": str(cm_path.relative_to(ML_ROOT.parent)),
            "metrics": metrics,
        }

    best_key = max(
        models_summary.keys(),
        key=lambda k: models_summary[k]["metrics"]["spam_f1"],
    )

    results = {
        "train_record_count": int(len(train_df)),
        "validation_record_count": int(len(val_df)),
        "vectorizer_params": {
            "lowercase": True,
            "stop_words": None,
            "ngram_range": [1, 2],
            "min_df": 2,
        },
        "best_model_key": best_key,
        "models": models_summary,
    }

    json_path = outputs_dir / "baseline_comparison.json"
    json_path.write_text(json.dumps(results, indent=2), encoding="utf-8")

    report_text = format_comparison_report(results, best_key)
    report_path = outputs_dir / "baseline_comparison_report.txt"
    report_path.write_text(report_text, encoding="utf-8")

    print(report_text)
    return results


if __name__ == "__main__":
    train_and_evaluate()
