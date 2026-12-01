"""Final holdout test evaluation and error analysis for the selected model.

Loads the saved Logistic Regression (class_weight="balanced") TF-IDF pipeline
without retraining, evaluates it once on test.csv at the default threshold,
computes PR-AUC, and writes redacted error-analysis and evaluation reports.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import average_precision_score

from train_baselines import (
    LABELS,
    ML_ROOT,
    evaluate_predictions,
    save_confusion_matrix_plot,
)

DEFAULT_MODEL_PATH = ML_ROOT / "artifacts" / "logistic_regression_balanced_tfidf.joblib"
DEFAULT_TEST_PATH = ML_ROOT / "data" / "processed" / "test.csv"
DEFAULT_VAL_SUMMARY_PATH = ML_ROOT / "outputs" / "models" / "baseline_comparison.json"
DEFAULT_EVAL_DIR = ML_ROOT / "outputs" / "evaluation"

PHONE_OR_CODE_RE = re.compile(r"\b\d{5,}\b")
URL_RE = re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)
EMAIL_RE = re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b")


def redact_and_shorten(text: str, max_len: int = 130) -> str:
    """Redact phone numbers, URLs, and emails, and shorten long messages."""
    redacted = URL_RE.sub("[URL]", text)
    redacted = EMAIL_RE.sub("[EMAIL]", redacted)
    redacted = PHONE_OR_CODE_RE.sub("[NUMBER]", redacted)
    if len(redacted) > max_len:
        return f"{redacted[: max_len - 3]}..."
    return redacted


def evaluate_on_test(
    model_path: Path = DEFAULT_MODEL_PATH,
    test_path: Path = DEFAULT_TEST_PATH,
    eval_dir: Path = DEFAULT_EVAL_DIR,
    val_summary_path: Path = DEFAULT_VAL_SUMMARY_PATH,
) -> dict:
    """Evaluate the selected saved pipeline once on the held-out test set."""
    if not model_path.exists():
        raise FileNotFoundError(f"Selected model artifact not found: {model_path}")
    if not test_path.exists():
        raise FileNotFoundError(f"Test dataset not found: {test_path}")

    pipeline = joblib.load(model_path)
    test_df = pd.read_csv(test_path, encoding="utf-8")

    X_test = test_df["message"].astype(str)
    y_test = test_df["label"].astype(str)

    y_pred = pipeline.predict(X_test)
    metrics = evaluate_predictions(y_test, y_pred)

    classes = list(pipeline.classes_)
    spam_idx = classes.index("spam")
    spam_probs = pipeline.predict_proba(X_test)[:, spam_idx]
    y_test_binary = (y_test == "spam").astype(int)
    pr_auc = round(float(average_precision_score(y_test_binary, spam_probs)), 4)
    metrics["pr_auc"] = pr_auc

    eval_dir.mkdir(parents=True, exist_ok=True)
    cm_path = eval_dir / "cm_test_logistic_regression_balanced.png"
    save_confusion_matrix_plot(
        metrics["confusion_matrix"]["matrix"],
        "Final Test CM — Logistic Regression (balanced)",
        cm_path,
    )

    # Error analysis: false positives (true=ham, pred=spam) & false negatives (true=spam, pred=ham)
    analysis_df = pd.DataFrame(
        {
            "true_label": y_test,
            "pred_label": y_pred,
            "spam_probability": spam_probs,
            "message": X_test,
        }
    )
    fp_df = analysis_df[
        (analysis_df["true_label"] == "ham") & (analysis_df["pred_label"] == "spam")
    ].sort_values("spam_probability", ascending=False)
    fn_df = analysis_df[
        (analysis_df["true_label"] == "spam") & (analysis_df["pred_label"] == "ham")
    ].sort_values("spam_probability", ascending=True)

    false_positives = [
        {
            "spam_probability": round(float(row.spam_probability), 4),
            "message_preview": redact_and_shorten(row.message),
        }
        for row in fp_df.head(10).itertuples(index=False)
    ]
    false_negatives = [
        {
            "spam_probability": round(float(row.spam_probability), 4),
            "message_preview": redact_and_shorten(row.message),
        }
        for row in fn_df.head(10).itertuples(index=False)
    ]

    validation_metrics = None
    if val_summary_path.exists():
        val_data = json.loads(val_summary_path.read_text(encoding="utf-8"))
        val_entry = val_data.get("models", {}).get("logistic_regression_balanced")
        if val_entry:
            validation_metrics = val_entry.get("metrics")

    payload = {
        "model_artifact": str(model_path.relative_to(ML_ROOT.parent)),
        "test_dataset": str(test_path.relative_to(ML_ROOT.parent)),
        "test_record_count": int(len(test_df)),
        "threshold": 0.5,
        "validation_reference_metrics": validation_metrics,
        "test_metrics": metrics,
        "error_analysis": {
            "false_positive_count": int(len(fp_df)),
            "false_negative_count": int(len(fn_df)),
            "representative_false_positives": false_positives,
            "representative_false_negatives": false_negatives,
        },
    }

    (eval_dir / "test_evaluation.json").write_text(
        json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    report_lines = [
        "Final Holdout Test Evaluation — Logistic Regression (class_weight=balanced)",
        "=" * 74,
        f"Model artifact: {payload['model_artifact']}",
        f"Test records: {payload['test_record_count']}",
        f"Default threshold: {payload['threshold']}",
        "",
        "Test Metrics (Distinct from Validation):",
        f"  - Accuracy:       {metrics['accuracy']:.4f}",
        f"  - Spam Precision: {metrics['spam_precision']:.4f}",
        f"  - Spam Recall:    {metrics['spam_recall']:.4f}",
        f"  - Spam F1:        {metrics['spam_f1']:.4f}",
        f"  - Macro F1:       {metrics['macro_f1']:.4f}",
        f"  - PR-AUC (spam):  {metrics['pr_auc']:.4f}",
        f"  - Confusion Matrix (rows=true {LABELS}, cols=pred {LABELS}): {metrics['confusion_matrix']['matrix']}",
        "",
        "Classification Report:",
        metrics["classification_report"],
    ]

    if validation_metrics:
        report_lines.extend(
            [
                "Validation Reference (for comparison only — never tuned on test):",
                f"  - Val Accuracy: {validation_metrics['accuracy']:.4f} | "
                f"Val Spam Prec: {validation_metrics['spam_precision']:.4f} | "
                f"Val Spam Rec: {validation_metrics['spam_recall']:.4f} | "
                f"Val Spam F1: {validation_metrics['spam_f1']:.4f} | "
                f"Val Macro F1: {validation_metrics['macro_f1']:.4f}",
                "",
            ]
        )

    report_text = "\n".join(report_lines)
    (eval_dir / "test_evaluation_report.txt").write_text(report_text, encoding="utf-8")

    error_lines = [
        "Error Analysis Report (Holdout Test Set — Redacted Previews)",
        "=" * 60,
        f"False Positives (true=ham, pred=spam): {len(fp_df)}",
        f"False Negatives (true=spam, pred=ham): {len(fn_df)}",
        "",
        "Representative False Positives:",
    ]
    for idx, item in enumerate(false_positives, start=1):
        error_lines.append(
            f"  {idx}. [p_spam={item['spam_probability']:.4f}] {item['message_preview']}"
        )

    error_lines.extend(["", "Representative False Negatives:"])
    for idx, item in enumerate(false_negatives, start=1):
        error_lines.append(
            f"  {idx}. [p_spam={item['spam_probability']:.4f}] {item['message_preview']}"
        )

    error_text = "\n".join(error_lines) + "\n"
    (eval_dir / "error_analysis.txt").write_text(error_text, encoding="utf-8")

    print(report_text)
    print(error_text)
    return payload


if __name__ == "__main__":
    evaluate_on_test()
