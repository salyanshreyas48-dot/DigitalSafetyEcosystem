# DigitalSafetyEcosystem

**DigitalSafetyEcosystem** is a comprehensive digital safety learning platform combining **structured education**, **interactive practice**, and **practical cybersecurity tools**.

---

## Product Positioning & Experiences

- **Public-Facing Experience**: Visitors can explore educational content and try the Message Analyzer without mandatory registration, backed by a 10-section editorial homepage.
- **Logged-In Experience**: Authenticated learners unlock a personalized environment with a Dashboard, Learning Centre, Daily Challenges, Weekly Assessments, Message Analyzer, AI Assistant, Leaderboards, Achievements, and Profile & Progress.
- **Personalization**: Learners start in one of three categories—**Students**, **General Users**, or **Senior Citizens**—which tailors recommendations, content presentation, and explanation complexity without restricting access to any educational topics.

---

## Visual Identity

- **Direction**: Warm, editorial, and modern, prioritizing whitespace, clear hierarchy, and accessibility.
- **Palette**: Deep teal (`#123F46`), Muted teal (`#237D78`), Warm ivory (`#F5F5EF`), White (`#FFFFFF`), Charcoal (`#26383A`), and Warm amber (`#E6AD58`).
- **Typography**: `Manrope` (or a similarly readable sans-serif).

---

## Technology Stack

| Layer                | Technology                                                              |
| :------------------- | :---------------------------------------------------------------------- |
| **Frontend**         | React.js, Tailwind CSS                                                  |
| **Backend**          | Python, FastAPI                                                         |
| **Database**         | Supabase PostgreSQL                                                     |
| **Authentication**   | Supabase Auth                                                           |
| **Machine Learning** | Python, Scikit-learn                                                    |
| **AI Assistant**     | Existing LLM API (grounded in a reliable cyber-safety knowledge source) |

### Technical Boundaries

- The initial Scikit-learn ML model classifies messages as **Spam** or **Legitimate** and must not be represented as a definitive fraud detector.
- The AI learning assistant must use a reliable cyber-safety knowledge source.

---

## Documentation

- [Product Design Blueprint](docs/PRODUCT_DESIGN_BLUEPRINT.md) — Finalized product positioning, public/logged-in experiences, personalization, visual identity, and design/technical boundaries.
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) — Development phases, milestones, and progress tracking.
- [Architecture Overview](docs/ARCHITECTURE.md) — High-level frontend, backend, database, authentication, AI, and ML architecture.
- [Project Rules](.agents/rules/project-rules.md) — Permanent development, UI/UX, security, and agentic workflow rules.

---

## Current Status

**Phase 1 (Workspace and Frontend Foundation)**: React + Vite + Tailwind CSS + React Router frontend foundation is verified; backend skeleton and approved blueprint design alignment are next.
