"""Pydantic schemas for health and SMS analysis endpoints."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class HealthResponse(BaseModel):
    """Public health-check response without internal paths or secrets."""

    status: Literal["ok", "degraded"]
    model_loaded: bool


class SMSAnalyzeRequest(BaseModel):
    """Request payload for SMS spam/legitimate classification."""

    message: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="SMS message text to analyze.",
    )

    @field_validator("message")
    @classmethod
    def validate_non_empty_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message must not be empty or whitespace only.")
        return cleaned


class SMSAnalyzeResponse(BaseModel):
    """Response payload for SMS classification."""

    category: Literal["spam", "ham"]
    spam_probability: float | None = Field(
        default=None,
        description="Uncalibrated model score for the spam class, if available.",
    )
    interpretation: str
    disclaimer: str
