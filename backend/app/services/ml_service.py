"""ML service wrapper that reuses ml/src/predict.py without duplicating logic."""

from __future__ import annotations

import logging
import sys
from pathlib import Path
from typing import Any

from app.config import ML_SRC_DIR

if str(ML_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(ML_SRC_DIR))

from predict import load_model, predict_message  # noqa: E402

logger = logging.getLogger(__name__)

ML_DISCLAIMER = (
    "This result is an automated machine-learning prediction based on "
    "historical SMS text patterns, not proof of fraud or guaranteed safety. "
    "The spam probability is an uncalibrated model score."
)


class ModelUnavailableError(RuntimeError):
    """Raised when the ML model artifact is not loaded or unavailable."""


class SMSClassifierService:
    """Loads the saved SMS classification pipeline once and serves predictions."""

    def __init__(self, model_path: Path) -> None:
        self._model_path = Path(model_path)
        self._model: Any = None

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    def load(self) -> bool:
        """Attempt to load the model artifact once at startup."""
        try:
            self._model = load_model(self._model_path)
            logger.info("SMS classification model loaded successfully.")
            return True
        except (FileNotFoundError, ValueError, OSError):
            self._model = None
            logger.warning("SMS classification model could not be loaded.")
            return False

    def analyze(self, message: str) -> dict[str, Any]:
        """Classify a validated SMS message using the preloaded pipeline."""
        if not self.is_loaded:
            raise ModelUnavailableError(
                "SMS classification model is currently unavailable."
            )

        prediction = predict_message(message, model=self._model)
        category = prediction["label"]
        spam_probability = prediction["spam_probability"]

        if category == "spam":
            interpretation = (
                "This message exhibits text patterns commonly associated with "
                "spam in the training dataset. Verify the sender independently "
                "before clicking links or replying."
            )
        else:
            interpretation = (
                "This message does not strongly match spam patterns in the "
                "training dataset. However, a legitimate classification does "
                "not guarantee that the message is safe."
            )

        logger.info(
            "Analyzed SMS message (length=%d, category=%s).",
            len(message),
            category,
        )

        return {
            "category": category,
            "spam_probability": spam_probability,
            "interpretation": interpretation,
            "disclaimer": ML_DISCLAIMER,
        }
