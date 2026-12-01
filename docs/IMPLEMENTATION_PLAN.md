# Implementation Plan

This document tracks the incremental development phases and milestones for **DigitalSafetyEcosystem**, aligned with [PRODUCT_DESIGN_BLUEPRINT.md](PRODUCT_DESIGN_BLUEPRINT.md). Each phase is implemented one feature at a time, verified with relevant checks, and approved before proceeding.

---

## Progress Overview

| Phase | Title | Status |
| :--- | :--- | :--- |
| 0 | Workspace Rules & Documentation | Completed |
| 1 | Workspace, Design System & Backend Skeleton | In Progress (Frontend Foundation Complete) |
| 2 | Public Homepage & Educational Previews | Pending |
| 3 | Authentication & Category Onboarding | Pending |
| 4 | User Profiles & Non-Restrictive Personalization | Pending |
| 5 | Learning Dashboard | Pending |
| 6 | Educational Content Management | Pending |
| 7 | Learning Centre & Daily Challenges | Pending |
| 8 | Weekly Assessments & Progressive Levels | Pending |
| 9 | ML Message Analyzer (Spam vs. Legitimate) | Pending |
| 10 | AI Learning Assistant (Cyber-Safety Grounded) | Pending |
| 11 | Gamification, Achievements & Leaderboards | Pending |
| 12 | Administrator Dashboard, Testing, Security & Deployment | Pending |

---

## Development Phases & Milestones

### Phase 1: Workspace, Design System & Backend Skeleton
- [x] Initialize the React.js + Vite + Tailwind CSS + React Router frontend structure in the project root.
- [x] Configure base routes and placeholder pages (`/`, `/login`, `/register`, `/dashboard`, `/learning-centre`, `/challenges`, `/message-analyzer`, `/ai-assistant`, `/leaderboard`, `/profile`).
- [ ] Align centralized CSS tokens and `Manrope` typography with the finalized warm, editorial palette (`#123F46`, `#237D78`, `#F5F5EF`, `#FFFFFF`, `#26383A`, `#E6AD58`).
- [ ] Initialize the Python + FastAPI backend skeleton, `.env.example` templates, and linting/formatting.
- **Milestone**: Frontend foundation and backend skeleton run locally with health-check verification and approved design tokens.

### Phase 2: Public Homepage & Educational Previews
- Implement the 10-section public homepage in the approved order:
  1. Header and navigation
  2. Dual-purpose hero (learning + Message Analyzer)
  3. Common online threats
  4. Safe digital practices
  5. Learning experience
  6. Practical safety tools
  7. Target audiences
  8. Platform benefits
  9. FAQ
  10. Footer
- Integrate custom educational illustrations and actual product interface previews.
- Allow guest exploration of public educational content without mandatory registration.
- **Milestone**: Public homepage renders cleanly across mobile and desktop with full accessibility compliance.

### Phase 3: Authentication & Category Onboarding
- Integrate Supabase Auth for sign-up, login, password reset, and session management.
- Implement FastAPI JWT verification middleware for protected routes while preserving guest access on public routes.
- Build onboarding capturing the learner's starting category (**Students**, **General Users**, or **Senior Citizens**).
- **Milestone**: End-to-end authenticated session and onboarding flow verified across frontend and backend.

### Phase 4: User Profiles & Non-Restrictive Personalization
- Design and migrate `profiles` in Supabase PostgreSQL with Row-Level Security (RLS).
- Allow learners to view/update their starting category, preferences, and accessibility settings.
- Implement personalization rules that adapt recommendations, presentation, and explanation complexity without restricting topic access.
- **Milestone**: Authenticated users can manage profiles and see category-adapted presentation.

### Phase 5: Learning Dashboard
- Build the personalized learner dashboard displaying current level, streak, active module progress, and next recommended activity.
- **Milestone**: Dashboard renders live learner progress from the FastAPI backend.

### Phase 6: Educational Content Management
- Define PostgreSQL schemas for modules, topics, lessons, and challenge items (including category-adapted presentation variants).
- Build backend CRUD endpoints and structured content validation.
- **Milestone**: Structured digital safety curriculum is stored, validated, and served via API.

### Phase 7: Learning Centre & Daily Challenges
- Implement the Learning Centre (publicly browsable with progress tracking for authenticated users) and interactive Daily Challenges.
- Persist lesson completion, challenge attempts, and immediate feedback for signed-in learners.
- **Milestone**: Learners can browse topics, complete daily challenges, and track progress.

### Phase 8: Weekly Assessments & Progressive Levels
- Build Weekly Assessments with scoring, review explanations, and mastery-based progressive level advancement.
- **Milestone**: Weekly assessments evaluate learner mastery and unlock progressive levels.

### Phase 9: ML Message Analyzer (Spam vs. Legitimate)
- Train and evaluate an independent Python + Scikit-learn model classifying messages as **Spam** or **Legitimate** (explicitly framed as a classification aid, never a definitive fraud detector).
- Expose inference through FastAPI with rate-limited guest trial access and saved history for authenticated learners.
- **Milestone**: Offline evaluation metrics documented and live Message Analyzer integrated across public and logged-in flows.

### Phase 10: AI Learning Assistant (Cyber-Safety Grounded)
- Integrate the existing LLM API behind FastAPI, grounded in a reliable cyber-safety knowledge source with input validation, guardrails, and rate limiting.
- Build the authenticated conversational learning assistant UI.
- **Milestone**: Learners receive accurate, cyber-safety-grounded educational guidance.

### Phase 11: Gamification, Achievements & Leaderboards
- Implement achievement badges, streak milestones, and privacy-respecting leaderboards for authenticated learners.
- Surface earned achievements in Profile & Progress and on the Dashboard.
- **Milestone**: Achievements trigger accurately and leaderboards update reliably.

### Phase 12: Administrator Dashboard, Testing, Security & Deployment
- Implement server-side RBAC and an Administrator Dashboard for curriculum management and platform analytics.
- Expand unit, integration, and end-to-end test coverage across frontend, backend, and ML modules.
- Conduct security review (RLS policies, secret management, input validation, CORS, auth boundaries) and prepare production deployment.
- **Milestone**: All checks pass and the platform is ready for production release.
