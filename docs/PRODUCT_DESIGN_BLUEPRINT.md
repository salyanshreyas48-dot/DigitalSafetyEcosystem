# Product Design Blueprint

This document captures the finalized product design direction for **DigitalSafetyEcosystem**. All frontend, backend, ML, and AI work must align with these approved decisions.

---

## 1. Product Positioning

**DigitalSafetyEcosystem** is a comprehensive digital safety learning platform combining:
- **Structured education**: Bite-sized, progressive lessons and curated topics.
- **Interactive practice**: Daily challenges and weekly assessments that reinforce safe habits.
- **Practical cybersecurity tools**: Hands-on tools such as a Message Analyzer and a guided AI Learning Assistant.

---

## 2. Public-Facing Experience

The public homepage must provide a polished, trustworthy first impression and meaningful access **without mandatory registration**.

### Homepage Section Order
1. **Header and navigation**
2. **Dual-purpose hero** introducing both structured learning and the Message Analyzer
3. **Common online threats**
4. **Safe digital practices**
5. **Learning experience**
6. **Practical safety tools**
7. **Target audiences**
8. **Platform benefits**
9. **FAQ**
10. **Footer**

### Guest Access Boundaries
- Visitors can explore educational content and try the Message Analyzer without registering.
- Personal progress tracking, saved analysis history, achievements, leaderboards, and full platform participation require authentication where appropriate.

---

## 3. Logged-In Experience

Authenticated learners have access to a personalized learning environment containing:
- **Dashboard**
- **Learning Centre**
- **Daily Challenges**
- **Weekly Assessments**
- **Message Analyzer**
- **AI Assistant**
- **Leaderboards**
- **Achievements**
- **Profile and Progress**

---

## 4. Personalization

The platform supports three starting learning categories:
- **Students**
- **General Users**
- **Senior Citizens**

### Personalization Rules
- Selecting a category influences **recommendations**, **content presentation**, and **explanation complexity**.
- Personalization must **never restrict access** to any educational topics; all learners can explore the full curriculum.

---

## 5. Visual Identity

- **Direction**: Warm, editorial, and modern.
- **Color Palette**:
  - Deep teal: `#123F46`
  - Muted teal: `#237D78`
  - Warm ivory: `#F5F5EF`
  - White: `#FFFFFF`
  - Charcoal: `#26383A`
  - Warm amber: `#E6AD58`
- **Typography**: `Manrope` (or a similarly readable sans-serif fallback).
- **Visual Assets**: Combine custom educational illustrations with actual product interface previews.

---

## 6. Design Boundaries

- Avoid generic admin-dashboard designs.
- Avoid excessive cards, gradients, and decorative effects.
- Prioritize whitespace, typography, and clear visual hierarchy.
- Follow mobile-first responsive implementation.
- Treat accessibility (WCAG contrast, semantic HTML, keyboard navigation, ARIA) as a core requirement.
- Never copy another product's branding or layout.
- Never represent placeholder functionality as complete.

---

## 7. Technical Boundaries

- **Approved Stack**: React.js, Tailwind CSS, Python + FastAPI, Supabase PostgreSQL, Supabase Auth, and Python + Scikit-learn.
- **ML Message Analyzer**: The initial Scikit-learn model classifies messages as **Spam** or **Legitimate**. It must **not** be described or presented as a definitive fraud detector.
- **AI Learning Assistant**: Must be grounded in a reliable cyber-safety knowledge source, with server-side guardrails and clear scope boundaries.
