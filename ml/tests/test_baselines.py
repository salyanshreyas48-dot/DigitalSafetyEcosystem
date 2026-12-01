"""Unit tests for the baseline TF-IDF + classifier pipelines and metrics."""

from __future__ import annotations

import sys
from pathlib import Path

import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB

ML_SRC = Path(__file__).resolve().parent.parent / "src"
if str(ML_SRC) not in sys.path:
    sys.path.insert(0, str(ML_SRC))

from train_baselines import build_pipeline, evaluate_predictions

SAMPLE_MESSAGES = [
    "Hey, are we still meeting for lunch today?",
    "Don't forget to bring the notes to class tomorrow.",
    "I will call you once I reach home.",
    "Can you send me the assignment link?",
    "Let's catch up this weekend for coffee.",
    "FREE entry in 2 a wkly comp to win FA Cup final tkts! Text WIN to 87121",
    "URGENT! You have won a 1000 pound prize. Call 09061701461 now to claim!",
    "Claim your free ringtone now! Reply TONE to 85023. 150p/msg.",
    "Congratulations! You are selected for a cash reward. Click link to claim.",
    "Win cash now! Text CASH to 86688 to receive your prize today.",
]
SAMPLE_LABELS = [
    "ham",
    "ham",
    "ham",
    "ham",
    "ham",
    "spam",
    "spam",
    "spam",
    "spam",
    "spam",
]


def test_pipeline_fit_and_valid_predictions():
    """Fitted pipelines must output only 'ham' or 'spam' labels."""
    for clf in (
        MultinomialNB(),
        LogisticRegression(max_iter=500, random_state=42),
        LogisticRegression(class_weight="balanced", max_iter=500, random_state=42),
    ):
        pipeline = build_pipeline(clf)
        pipeline.fit(SAMPLE_MESSAGES, SAMPLE_LABELS)
        preds = pipeline.predict(
            [
                "See you at 5pm near the library.",
                "WIN a free prize now! Text WIN to 87121.",
            ]
        )
        assert len(preds) == 2
        assert set(preds).issubset({"ham", "spam"})


def test_evaluate_predictions_metrics():
    """Verify accuracy, spam precision/recall/F1, macro F1, and confusion matrix."""
    y_true = ["ham", "ham", "spam", "spam"]
    y_pred = ["ham", "spam", "spam", "ham"]

    metrics = evaluate_predictions(y_true, y_pred)

    assert metrics["accuracy"] == 0.5
    assert metrics["spam_precision"] == 0.5
    assert metrics["spam_recall"] == 0.5
    assert metrics["spam_f1"] == 0.5
    assert metrics["macro_f1"] == 0.5
    assert metrics["confusion_matrix"]["labels"] == ["ham", "spam"]
    assert metrics["confusion_matrix"]["matrix"] == [[1, 1], [1, 1]]
    assert "classification_report" in metrics


def test_saved_pipeline_roundtrip(tmp_path: Path):
    """Saved joblib pipeline must load and produce identical predictions."""
    pipeline = build_pipeline(
        LogisticRegression(class_weight="balanced", max_iter=500, random_state=42)
    )
    pipeline.fit(SAMPLE_MESSAGES, SAMPLE_LABELS)

    artifact_path = tmp_path / "test_model.joblib"
    joblib.dump(pipeline, artifact_path)

    loaded = joblib.load(artifact_path)
    test_inputs = [
        "Are you coming to the study session?",
        "URGENT! Claim your free cash prize now!",
    ]
    original_preds = pipeline.predict(test_inputs).tolist()
    loaded_preds = loaded.predict(test_inputs).tolist()

    assert loaded_preds == original_preds
    assert set(loaded_preds).issubset({"ham", "spam"})
