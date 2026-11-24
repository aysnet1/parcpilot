# PARCPILOT — Architecture, Modularity & Scrum Rules

## 1. Tech Stack & Runtime Baseline
- **Framework**: Angular v22 (Standalone Components only — NEVER create `NgModule` files).
- **Change Detection**: Zoneless by default (`provideZonelessChangeDetection()`). Every component MUST declare `changeDetection: ChangeDetectionStrategy.OnPush`.
- **State Management**: Angular Signals (`signal`, `computed`, `effect`) inside per-feature Signal stores (`store/`). Avoid introducing NgRx or heavy global state libraries unless approved by the Core Team.
- **Styling**: Tailwind CSS v4 (`@import "tailwindcss";` and `@theme` tokens in `frontend/src/styles.css`). Always use semantic theme utility classes (e.g., `bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `border-border`, `bg-primary`) instead of arbitrary hex values.
- **Testing**: Vitest (`ng test`).

## 2. Plug & Play Feature Architecture (Zero Core Edits)
Every business domain lives inside `frontend/src/app/features/<feature-name>/` and MUST be 100% self-contained:

```text
frontend/src/app/features/<feature-name>/
├── manifest.ts        # FeatureManifest (routePath, loadChildren, navItem, allowedRoles, i18n)
├── routes.ts          # Lazy feature routes
├── pages/             # Routed smart pages
├── components/        # Feature-specific presentational components & modals
├── services/          # API adapters aligned with backend/contracts/openapi.yaml
├── store/             # Feature Signal store
├── models/            # Feature TypeScript interfaces & enums
└── i18n/
    └── fr.json        # Official French translations (extensible to ar.json / en.json)
```

### Hard Encapsulation Constraints
1. **Never modify `src/app/core/`** when implementing a feature story (such as `auth`, `dashboard`, `chauffeurs`, or `vehicules`).
2. **Never import across sibling features** (e.g., `chauffeurs` must never import from `vehicules`). Shared UI belongs in `@shared/*`; cross-cutting contracts belong in `@core/*`.
3. **Single-line registration**: Register a new feature exclusively by adding its manifest to `ENABLED_FEATURES` in `frontend/src/app/features/feature-registry.ts`.
4. **Authentication scope**: Login ONLY (`Se connecter` at `/login`). Do NOT create public registration (`/register`), sign-up links, or self-service account creation flows.
5. **Backend isolation**: Keep `backend/` completely decoupled. All frontend API services MUST conform strictly to `backend/contracts/openapi.yaml` and support toggling between mock data and live HTTP via `environment.useMockData`.

## 3. Scrum Team Ownership Boundaries
- **Core Team**: `frontend/src/app/core/`, `frontend/src/app/shared/`, `frontend/src/styles.css`.
- **Team A (Auth & Dashboard)**: `frontend/src/app/features/auth/`, `frontend/src/app/features/dashboard/`.
- **Team B (Drivers)**: `frontend/src/app/features/chauffeurs/`.
- **Team C (Vehicles)**: `frontend/src/app/features/vehicules/`.
- **Backend Team**: `backend/` and `backend/contracts/openapi.yaml`.

## 4. Roles & RBAC (Per UML Specification)
Reference `docs/uml/Diagrammes_UML_Projet.docx`:
- `DIRECTEUR`
- `DIRECTEUR_LOGISTIQUE`
- `CHEF_DE_PARC` (primary CRUD actor for Chauffeurs and Vehicules)
- `CHAUFFEUR`
