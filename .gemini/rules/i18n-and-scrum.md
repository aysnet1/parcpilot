# PARCPILOT — i18n, Naming & Code Quality Rules

## 1. Internationalization (French Default, Future Multi-Language Ready)
- **Official default language**: French (`fr`), matching all mockups and UML specifications.
- **Zero hardcoded UI strings**: Every user-visible label, button, placeholder, modal title, table header, toast, and validation message MUST come from a translation key via the `t` pipe (`{{ 'chauffeurs.title' | t }}`) or `I18nService.translate(...)`.
- **Per-module dictionaries**: Store each feature's translations inside `frontend/src/app/features/<feature>/i18n/fr.json` and register them in `manifest.ts`.
- **Adding future languages (`ar`, `en`)**: Add `ar.json` / `en.json` next to `fr.json` and add the dynamic import loader in `manifest.ts`. `I18nService.setLocale('ar')` automatically flips `document.documentElement.dir = 'rtl'`, so prefer logical Tailwind spacing/alignment classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) wherever practical.

## 2. Code & File Naming Conventions
- **Code language**: All TypeScript symbols, filenames, comments, commit messages, and AI rules are written in **English** (domain terms aligned with the UML/OpenAPI schema such as `chauffeurs` and `vehicules` are permitted for route/module clarity).
- **File suffixes**: `*.page.ts` (routed smart views), `*.component.ts` (reusable UI), `*.service.ts` (API/business services), `*.store.ts` (Signal stores), `*.model.ts` (types/interfaces), `manifest.ts`, `routes.ts`.
- **Component selector prefix**: `pp-` (e.g., `pp-login-page`, `pp-chauffeurs-list-page`).
- **Templates**: Always use Angular modern built-in control flow (`@if`, `@for`, `@switch`) — never legacy `*ngIf` / `*ngFor`.
- **Inputs/Outputs**: Use signal-based `input()`, `input.required()`, `output()`, and `model()`.

## 3. Git & PR Hygiene for Scrum
- One PR per user story, scoped strictly to your team's feature folder.
- Never commit changes to `core/` or sibling feature folders inside a feature PR.
- Keep `backend/contracts/openapi.yaml` updated whenever a new endpoint or payload field is agreed upon.
