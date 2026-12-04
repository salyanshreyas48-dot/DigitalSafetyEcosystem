"""API routes for health checks, SMS analysis, and AI chat."""

from __future__ import annotations

from fastapi import APIRouter, Header, HTTPException, Request, status

from app.schemas.sms import HealthResponse, SMSAnalyzeRequest, SMSAnalyzeResponse
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import ChatServiceUnavailableError
from app.services.ml_service import ModelUnavailableError, SMSClassifierService
from app.services.supabase_service import (
    SupabaseAuthenticationError,
    SupabaseProfileError,
)
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


def _get_classifier_service(request: Request) -> SMSClassifierService:
    service = getattr(request.app.state, "classifier_service", None)
    if service is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="SMS classification service is not initialized.",
        )
    return service


@router.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check(request: Request) -> HealthResponse:
    """Report application status and whether the ML model is loaded."""
    service = getattr(request.app.state, "classifier_service", None)
    model_loaded = bool(service and service.is_loaded)
    return HealthResponse(
        status="ok" if model_loaded else "degraded",
        model_loaded=model_loaded,
    )


@router.post(
    "/api/v1/analyze/sms",
    response_model=SMSAnalyzeResponse,
    tags=["SMS Analysis"],
)
def analyze_sms(payload: SMSAnalyzeRequest, request: Request) -> SMSAnalyzeResponse:
    """Classify an SMS message using the preloaded ML pipeline."""
    service = _get_classifier_service(request)

    try:
        result = service.analyze(payload.message)
    except ModelUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc

    return SMSAnalyzeResponse(**result)


@router.post(
    "/api/v1/chat",
    response_model=ChatResponse,
    tags=["AI Assistant"],
)
def chat_with_assistant(
    payload: ChatRequest,
    request: Request,
    authorization: str | None = Header(default=None),
) -> ChatResponse:
    """Generate a personalized cyber-safety response for an authenticated user."""

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication is required to use the AI assistant.",
        )

    access_token = authorization.removeprefix("Bearer ").strip()

    if not access_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="A valid access token is required.",
        )

    supabase_service = getattr(request.app.state, "supabase_service", None)

    if supabase_service is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is not initialized.",
        )

    try:
        profile = supabase_service.get_authenticated_profile(access_token)
    except SupabaseAuthenticationError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session is invalid or expired. Please sign in again.",
        ) from exc
    except SupabaseProfileError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to verify your account profile. Please try again.",
        ) from exc

    service = getattr(request.app.state, "chat_service", None)

    if service is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI assistant is not initialized.",
        )

    history = [item.model_dump() for item in payload.history]

    try:
        reply = service.reply(payload.message, history, profile)
    except ChatServiceUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI assistant is not configured.",
        ) from exc
    except Exception as exc:
        logger.exception("AI assistant provider request failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI assistant could not generate a response. Please try again.",
        ) from exc

    return ChatResponse(reply=reply)
