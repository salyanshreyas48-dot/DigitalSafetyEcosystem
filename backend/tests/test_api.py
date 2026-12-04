"""Integration tests for the FastAPI backend and ML service integration."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import Settings  # noqa: E402
from app.main import create_app  # noqa: E402
from app.services.supabase_service import (
    SupabaseAuthenticationError,
    SupabaseProfileError,
)


@pytest.fixture()
def client():
    """TestClient with the real pre-trained SMS model loaded at startup."""
    app = create_app()
    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint_when_model_loaded(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data == {"status": "ok", "model_loaded": True}


def test_analyze_sms_spam_prediction(client: TestClient):
    response = client.post(
        "/api/v1/analyze/sms",
        json={
            "message": (
                "URGENT! You have won a 1000 pound cash prize. "
                "Call 09061701461 now to claim!"
            )
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert set(data.keys()) == {
        "category",
        "spam_probability",
        "interpretation",
        "disclaimer",
    }
    assert data["category"] == "spam"
    assert isinstance(data["spam_probability"], float)
    assert 0.0 <= data["spam_probability"] <= 1.0
    assert "not proof of fraud" in data["disclaimer"].lower()
    assert "uncalibrated" in data["disclaimer"].lower()


def test_analyze_sms_ham_prediction(client: TestClient):
    response = client.post(
        "/api/v1/analyze/sms",
        json={"message": "Hey, are we still meeting for lunch after class?"},
    )
    assert response.status_code == 200
    data = response.json()
    assert set(data.keys()) == {
        "category",
        "spam_probability",
        "interpretation",
        "disclaimer",
    }
    assert data["category"] == "ham"
    assert isinstance(data["spam_probability"], float)
    assert 0.0 <= data["spam_probability"] <= 1.0
    assert "does not guarantee" in data["interpretation"].lower()
    assert "not proof of fraud" in data["disclaimer"].lower()


@pytest.mark.parametrize(
    "payload",
    [
        {"message": ""},
        {"message": "   \n\t  "},
        {"message": 12345},
        {},
        {"text": "wrong field name"},
    ],
)
def test_analyze_sms_rejects_empty_and_invalid_payloads(
    client: TestClient, payload: dict
):
    response = client.post("/api/v1/analyze/sms", json=payload)
    assert response.status_code == 422


def test_analyze_sms_rejects_oversized_request(client: TestClient):
    oversized_message = "a" * 20000
    response = client.post(
        "/api/v1/analyze/sms",
        json={"message": oversized_message},
    )
    assert response.status_code == 413


def test_missing_model_artifact_handled_gracefully(tmp_path: Path):
    missing_model = tmp_path / "missing_model.joblib"
    app = create_app(Settings(model_path=missing_model))

    with TestClient(app) as missing_client:
        health_resp = missing_client.get("/health")
        assert health_resp.status_code == 200
        assert health_resp.json() == {"status": "degraded", "model_loaded": False}

        analyze_resp = missing_client.post(
            "/api/v1/analyze/sms",
            json={"message": "Hello, checking service behavior."},
        )
        assert analyze_resp.status_code == 503
        detail = analyze_resp.json()["detail"]
        assert str(missing_model) not in detail
        assert "unavailable" in detail.lower()


def test_cors_allows_local_frontend_origin(client: TestClient):
    response = client.options(
        "/api/v1/analyze/sms",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.status_code == 200
    assert (
        response.headers.get("access-control-allow-origin") == "http://localhost:5173"
    )


def test_chat_rejects_missing_authentication(client: TestClient):
    response = client.post(
        "/api/v1/chat",
        json={"message": "Explain phishing."},
    )

    assert response.status_code == 401


def test_chat_rejects_invalid_token(client: TestClient):
    class InvalidSupabaseService:
        def get_authenticated_profile(self, access_token):
            raise SupabaseAuthenticationError("Invalid token")

    client.app.state.supabase_service = InvalidSupabaseService()

    response = client.post(
        "/api/v1/chat",
        headers={"Authorization": "Bearer invalid-token"},
        json={"message": "Explain phishing."},
    )

    assert response.status_code == 401


def test_chat_handles_missing_profile(client: TestClient):
    class MissingProfileService:
        def get_authenticated_profile(self, access_token):
            raise SupabaseProfileError("Profile unavailable")

    client.app.state.supabase_service = MissingProfileService()

    response = client.post(
        "/api/v1/chat",
        headers={"Authorization": "Bearer test-token"},
        json={"message": "Explain phishing."},
    )

    assert response.status_code == 503


def test_chat_uses_verified_profile_for_personalization(
    client: TestClient,
):
    expected_profile = {
        "user_id": "test-user-id",
        "category": "Student",
    }

    class MockSupabaseService:
        def get_authenticated_profile(self, access_token):
            assert access_token == "test-token"
            return expected_profile

    class MockChatService:
        def reply(self, message, history, profile):
            assert message == "Explain phishing."
            assert history == []
            assert profile == expected_profile
            return "Phishing is a deceptive attempt to steal information."

    client.app.state.supabase_service = MockSupabaseService()
    client.app.state.chat_service = MockChatService()

    response = client.post(
        "/api/v1/chat",
        headers={"Authorization": "Bearer test-token"},
        json={"message": "Explain phishing."},
    )

    assert response.status_code == 200
    assert "Phishing" in response.json()["reply"]
