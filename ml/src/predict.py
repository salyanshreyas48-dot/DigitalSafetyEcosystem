"""Standalone prediction engine for Spam vs. Legitimate (ham) SMS messages.

Loads the saved Scikit-learn pipeline safely and classifies a single text
message. Outputs are analytical aids only: probabilities are uncalibrated model
scores, and predictions do not prove a message is fraudulent.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

import joblib

ML_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_MODEL_PATH = ML_ROOT / "artifacts" / "logistic_regression_balanced_tfidf.joblib"


def load_model(model_path: Path | str = DEFAULT_MODEL_PATH) -> Any:
    """Safely load a serialized Scikit-learn classification pipeline."""
    path = Path(model_path)
    if not path.exists():
        raise FileNotFoundError(
            f"Model artifact not found at '{path}'. Run train_baselines.py first."
        )
    if not path.is_file():
        raise ValueError(f"Model path '{path}' is not a file.")
    return joblib.load(path)


def validate_message_input(message: Any) -> str:
    """Validate that input is a non-empty string and return it stripped."""
    if not isinstance(message, str):
        raise ValueError("Message input must be a string.")
    cleaned = message.strip()
    if not cleaned:
        raise ValueError("Message input must be a non-empty string.")
    return cleaned


def predict_message(
    message: str,
    model: Any = None,
    model_path: Path | str = DEFAULT_MODEL_PATH,
) -> dict[str, Any]:
    """Classify a single SMS message as 'spam' or 'ham'."""
    validated_text = validate_message_input(message)
    pipeline = model if model is not None else load_model(model_path)

    predicted_label = str(pipeline.predict([validated_text])[0])

    spam_probability: float | None = None
    if hasattr(pipeline, "predict_proba") and hasattr(pipeline, "classes_"):
        classes = list(pipeline.classes_)
        if "spam" in classes:
            spam_idx = classes.index("spam")
            spam_probability = round(
                float(pipeline.predict_proba([validated_text])[0][spam_idx]), 4
            )

    display_label = "Spam" if predicted_label == "spam" else "Legitimate"
    if spam_probability is not None:
        human_result = (
            f"Classified as {display_label} "
            f"(model spam score: {spam_probability:.2%}; uncalibrated score, "
            "not proof of fraud)."
        )
    else:
        human_result = (
            f"Classified as {display_label} "
            "(analytical classification only, not proof of fraud)."
        )

    return {
        "label": predicted_label,
        "spam_probability": spam_probability,
        "result": human_result,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print('Usage: python ml/src/predict.py "Your message text here"')
        sys.exit(1)
    output = predict_message(" ".join(sys.argv[1:]))
    print(json.dumps(output, indent=2))
