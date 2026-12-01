"""API routes for health checks and SMS analysis."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request, status

from app.schemas.sms import HealthResponse, SMSAnalyzeRequest, SMSAnalyzeResponse
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import ChatServiceUnavailableError
from app.services.ml_service import ModelUnavailableError, SMSClassifierService
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import ChatServiceUnavailableError

router = APIRouter()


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
) -> ChatResponse:
    """Generate a cyber-safety response using Gemini."""
    service = getattr(request.app.state, "chat_service", None)

    if service is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI assistant is not initialized.",
        )

    history = [item.model_dump() for item in payload.history]

    try:
        reply = service.reply(payload.message, history)
    except ChatServiceUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI assistant is not configured.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI assistant could not generate a response. Please try again.",
        )

    return ChatResponse(reply=reply)
