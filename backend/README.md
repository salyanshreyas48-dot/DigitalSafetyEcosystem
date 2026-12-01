# DigitalSafetyEcosystem — FastAPI Backend

FastAPI service that loads the pre-trained SMS classification pipeline from `ml/` once at startup and exposes health and SMS analysis endpoints.

---

## Directory Structure

```text
backend/
├── app/
│   ├── api/
│   │   └── routes.py          # /health and /api/v1/analyze/sms endpoints
│   ├── schemas/
│   │   └── sms.py             # Pydantic request and response models
│   ├── services/
│   │   └── ml_service.py      # Wrapper around ml/src/predict.py
│   ├── config.py              # Environment configuration & path resolution
│   └── main.py                # FastAPI app, lifespan, CORS, size limits
├── tests/
│   └── test_api.py            # TestClient integration tests
├── .gitignore
├── requirements.txt
└── README.md
```

---

## Environment Setup & Dependency Installation

From the repository root (`DigitalSafetyEcosystem/`):

```bash
# Option A: Create a dedicated backend virtual environment
python3 -m venv backend/.venv
source backend/.venv/bin/activate
pip install -r backend/requirements.txt
```

### Configuration (Optional Environment Variables)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `MODEL_PATH` | `ml/artifacts/logistic_regression_balanced_tfidf.joblib` | Path to the serialized Scikit-learn pipeline |
| `MAX_SMS_LENGTH` | `2000` | Maximum allowed SMS message length (characters) |
| `MAX_REQUEST_BYTES` | `16384` | Maximum allowed HTTP request body size (bytes) |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins |

---

## Starting the Server

Run from either the repository root or inside `backend/`:

```bash
# From repository root:
uvicorn app.main:app --app-dir backend --reload --port 8000

# Or from inside backend/:
cd backend && uvicorn app.main:app --reload --port 8000
```

---

## Available Endpoints

### `GET /health`
Returns service status and whether the ML model loaded successfully (without exposing internal file paths).

```json
{
  "status": "ok",
  "model_loaded": true
}
```

### `POST /api/v1/analyze/sms`
Classifies an SMS message as `spam` or `ham` using the preloaded Scikit-learn pipeline.

**Example Request**:
```json
{
  "message": "URGENT! You have won a 1000 pound cash prize. Call 09061701461 now to claim!"
}
```

**Example Response**:
```json
{
  "category": "spam",
  "spam_probability": 0.9612,
  "interpretation": "This message exhibits text patterns commonly associated with spam in the training dataset. Verify the sender independently before clicking links or replying.",
  "disclaimer": "This result is an automated machine-learning prediction based on historical SMS text patterns, not proof of fraud or guaranteed safety. The spam probability is an uncalibrated model score."
}
```

---

## ML Model Integration

- `backend/app/config.py` resolves `ml/src/` and `ml/artifacts/logistic_regression_balanced_tfidf.joblib` relative to the repository root, independent of the working directory.
- `backend/app/services/ml_service.py` imports `load_model` and `predict_message` directly from `ml/src/predict.py` so prediction logic is never duplicated.
- The model is loaded once during FastAPI's `lifespan` startup and stored on `app.state.classifier_service`. Missing artifacts are handled gracefully (`status: "degraded"` on `/health`, `503` on `/api/v1/analyze/sms`).

---

## Running Tests

```bash
python3 -m pytest -v backend/tests
```
