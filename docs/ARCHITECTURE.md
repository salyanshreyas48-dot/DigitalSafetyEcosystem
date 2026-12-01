# System Architecture

This document describes the high-level architecture for **DigitalSafetyEcosystem**, supporting both public guest exploration and a personalized authenticated learning experience.

---

## High-Level System Overview

```
+-----------------------------------+
|        React.js + Tailwind        |
|    (Public & Authenticated Web)   |
+-----------------+-----------------+
                  | HTTPS / JSON (+ Bearer JWT when authenticated)
                  v
+-----------------------------------+
|          Python + FastAPI         |
|   (API Gateway, Business Logic,   |
|    Auth Verification, Guardrails) |
+----+------------+------------+----+
     |            |            |
     |            |            +----------------------+
     v            v                                   v
+---------+  +--------------------+         +-------------------+
|Supabase |  | Python +           |         | Existing LLM API  |
|Auth &   |  | Scikit-learn       |         | + Cyber-Safety    |
|Postgres |  | (Spam/Legitimate   |         |   Knowledge Base  |
+---------+  |  Classifier)       |         +-------------------+
             +--------------------+
```

---

## 1. Public & Authenticated Application Experiences

- **Public-Facing Experience (Guest Access)**:
  - Accessible without registration: 10-section editorial homepage, public educational content browsing, and trial access to the Message Analyzer.
  - Guest requests do not persist personal progress or saved analysis history.
- **Authenticated Experience (Logged-In Learners)**:
  - Unlocks personal progress tracking, saved Message Analyzer history, Dashboard, Learning Centre, Daily Challenges, Weekly Assessments, AI Assistant, Leaderboards, Achievements, and Profile & Progress.
  - Supports three starting learning categories (**Students**, **General Users**, **Senior Citizens**) that adapt recommendations, presentation, and explanation complexity without restricting topic access.

---

## 2. Frontend Architecture (React.js + Tailwind CSS)

- **Design System**: Warm, editorial, modern visual identity (`#123F46`, `#237D78`, `#F5F5EF`, `#FFFFFF`, `#26383A`, `#E6AD58`) with `Manrope` typography, mobile-first responsive layouts, semantic HTML, and WCAG-compliant accessibility.
- **Structure**:
  - Reusable UI primitives, layout shells, and custom educational illustrations paired with real UI previews.
  - Feature-oriented modules separating public/guest routes from authenticated learner and administrator views.
  - Centralized API client layer that attaches Supabase Auth JWTs when signed in and handles public vs. protected responses cleanly.
- **Security**: No secrets or private keys in frontend bundles; only public Supabase project URL and anon key via environment variables.

---

## 3. Backend Architecture (Python + FastAPI)

- **Role**: Central application API enforcing business rules, Pydantic input validation, guest vs. authenticated access boundaries, and integrations with PostgreSQL, ML inference, and the AI assistant.
- **Layering**:
  - **Routers**: Versioned REST endpoints (`/api/v1/...`), distinguishing public read/trial endpoints from authenticated user and admin endpoints.
  - **Dependencies / Middleware**: Optional vs. required Supabase JWT verification, rate limiting (especially on guest Message Analyzer and AI Assistant endpoints), and server-side RBAC.
  - **Services**: Domain logic for personalization, lessons, challenges, assessments, gamification, ML classification, and AI assistant orchestration.

---

## 4. Database Architecture (Supabase PostgreSQL)

- **Core Domain Tables**:
  - `profiles`: Learner metadata, starting category (`students`, `general_users`, `senior_citizens`), preferences, current level, and role.
  - `modules` & `lessons`: Structured digital safety curriculum, presentation variants, and daily challenges.
  - `lesson_progress`: Completion status, timestamps, and challenge scores.
  - `assessments` & `assessment_attempts`: Weekly evaluations and mastery outcomes.
  - `message_analyses`: Saved Message Analyzer history for authenticated learners.
  - `achievements` & `user_achievements`: Gamification milestones and earned badges.
- **Security**: Row-Level Security (RLS) enabled on user-owned tables; explicit foreign keys and indexed lookup columns.

---

## 5. Authentication & Authorization (Supabase Auth)

- **Authentication**: Handled by Supabase Auth (email/password and configured providers), issuing signed JWTs.
- **Authorization**:
  - Public routes allow unauthenticated access to educational content and trial Message Analyzer calls.
  - Protected routes require a valid JWT verified by FastAPI.
  - Administrative routes enforce explicit server-side admin role checks.

---

## 6. Machine Learning Architecture (Python + Scikit-learn)

- **Purpose**: Independent Scikit-learn pipeline that classifies messages as **Spam** or **Legitimate** (explicitly scoped and communicated as a classification aid, not a definitive fraud detector).
- **Workflow**:
  - **Offline Training**: Reproducible Python training scripts with preprocessing, feature engineering, cross-validation, and documented evaluation metrics.
  - **Online Inference**: FastAPI service endpoint validates message input, runs inference using versioned model artifacts, and returns classification results with appropriate disclaimers and fallbacks.

---

## 7. AI Assistant Architecture (Existing LLM API)

- **Purpose**: Context-aware educational assistant helping learners understand digital safety concepts and scenarios.
- **Knowledge Grounding & Security**:
  - All LLM API calls are proxied through FastAPI using server-side environment variables.
  - Responses are grounded in a **reliable cyber-safety knowledge source** to keep guidance accurate and aligned with platform curriculum.
  - Requests pass through input validation, topic/safety guardrails, and rate limiting before returning responses to the frontend.
