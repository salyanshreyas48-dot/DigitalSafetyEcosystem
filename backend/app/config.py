"""Application configuration for the FastAPI backend."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BACKEND_ROOT = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_ROOT.parent
ML_SRC_DIR = PROJECT_ROOT / "ml" / "src"

load_dotenv(BACKEND_ROOT / ".env")

DEFAULT_MODEL_PATH = (
    PROJECT_ROOT / "ml" / "artifacts" / "logistic_regression_balanced_tfidf.joblib"
)


def _parse_cors_origins(raw_origins: str) -> list[str]:
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    app_name: str = "DigitalSafetyEcosystem API"
    app_version: str = "0.1.0"
    model_path: Path = Path(os.getenv("MODEL_PATH", str(DEFAULT_MODEL_PATH)))
    max_sms_length: int = int(os.getenv("MAX_SMS_LENGTH", "2000"))
    max_request_bytes: int = int(os.getenv("MAX_REQUEST_BYTES", "16384"))
    gemini_api_key: str | None = os.getenv("GEMINI_API_KEY")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    openrouter_api_key: str | None = os.getenv("OPENROUTER_API_KEY")
    openrouter_model: str = os.getenv("OPENROUTER_MODEL", "openrouter/free")
    supabase_url: str | None = os.getenv("SUPABASE_URL")
    supabase_anon_key: str | None = os.getenv("SUPABASE_ANON_KEY")
    cors_origins: tuple[str, ...] = tuple(
        _parse_cors_origins(
            os.getenv(
                "CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173",
            )
        )
    )


def get_settings() -> Settings:
    return Settings()
