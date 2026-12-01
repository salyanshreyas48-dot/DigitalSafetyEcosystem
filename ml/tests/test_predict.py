"""Unit tests for the standalone prediction engine in ml/src/predict.py."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest

ML_ROOT = Path(__file__).resolve().parent.parent
ML_SRC = ML_ROOT / "src"
if str(ML_SRC) not in sys.path:
    sys.path.insert(0, str(ML_SRC))

from predict import DEFAULT_MODEL_PATH, load_model, predict_message


def test_predict_valid_ham_and_spam_messages():
    """Saved model must support predicting both 'ham' and 'spam' labels."""
    ham_result = predict_message("Hey, let me know when you get home from class.")
    spam_result = predict_message(
        "URGENT! You have won a 1000 pound cash prize. Call 09061701461 now to claim!"
    )

    assert ham_result["label"] == "ham"
    assert spam_result["label"] == "spam"

    for res in (ham_result, spam_result):
        assert res["label"] in {"ham", "spam"}
        assert isinstance(res["spam_probability"], float)
        assert 0.0 <= res["spam_probability"] <= 1.0
        assert isinstance(res["result"], str) and len(res["result"]) > 0
        assert "not proof of fraud" in res["result"].lower()


@pytest.mark.parametrize("invalid_input", ["", "   ", "\n\t", None, 123, ["hello"]])
def test_predict_rejects_empty_and_invalid_inputs(invalid_input):
    """Empty strings and non-string inputs must raise ValueError."""
    with pytest.raises(ValueError):
        predict_message(invalid_input)


def test_load_model_missing_artifact_raises(tmp_path: Path):
    """Missing model artifact must raise FileNotFoundError gracefully."""
    missing_path = tmp_path / "does_not_exist.joblib"
    with pytest.raises(FileNotFoundError):
        load_model(missing_path)

    with pytest.raises(FileNotFoundError):
        predict_message("Hello world", model_path=missing_path)


def test_model_loading_and_prediction_consistency():
    """Preloaded model and path-loaded model must return identical results."""
    loaded_model = load_model(DEFAULT_MODEL_PATH)
    sample = "Claim your free ringtone now! Reply TONE to 85023."

    via_path = predict_message(sample, model_path=DEFAULT_MODEL_PATH)
    via_instance = predict_message(sample, model=loaded_model)

    assert via_path == via_instance
