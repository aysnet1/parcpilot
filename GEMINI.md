# GEMINI.md — PARCPILOT Workspace Instructions

You are working on **PARCPILOT**, a modular **Angular v22 + Tailwind CSS v4** fleet management platform built by a 4-person Scrum team.

## Mandatory Context & Rules

Before planning or writing code, load and strictly enforce all project rules in `.agent/rules/`:

1. `.agent/rules/01-architecture-and-scrum.md` — Angular standards, feature isolation, requested-scope limits, and Scrum ownership boundaries.
2. `.agent/rules/02-design-system-parcpilot.md` — Exact hex color tokens, typography, layout geometry, and visual mockup references in `docs/design/mockups/`.
3. `.agent/rules/03-i18n-and-conventions.md` — Project-wide conventions for concise French UI text and comments, readable code, naming, and Angular templates.
4. `.agent/rules/04-plug-and-play-module-guide.md` — Step-by-step recipe for adding new modules without modifying `core/`.

## Non-Negotiable Guardrails

- **NEVER modify `frontend/src/app/core/`** when implementing a feature module task.
- **NEVER create a registration/sign-up page or endpoint** (`Se connecter` login only).
- **NEVER hardcode French UI text** in templates; put all strings in the feature's `i18n/fr.json`.
- **ALWAYS inspect the matching PNG in `docs/design/mockups/`** before implementing any UI screen or modal.
- **ALWAYS align API models and endpoints** with `backend/contracts/openapi.yaml`.
