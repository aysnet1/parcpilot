# PARCPILOT — Architecture, Modularity & Scrum Rules

## Project Rule Compliance
- Before every change, read the rules in `.agent/rules/` and apply all relevant requirements.
- If a request conflicts with a project rule, stop and ask before editing.

## 1. Tech Stack & Runtime Baseline
- **Framework**: Angular v22 (Standalone Components only — NEVER create `NgModule` files).
- **Change Detection**: Zoneless by default (`provideZonelessChangeDetection()`). Every component MUST declare `changeDetection: ChangeDetectionStrategy.OnPush`.
- **State Management**: Angular Signals (`signal`, `computed`, `effect`) inside per-feature Signal stores (`store/`). Avoid introducing NgRx or heavy global state libraries unless approved by the Core Team.
- **Styling**: Tailwind CSS v4 (`@import "tailwindcss";` and `@theme` tokens in `frontend/src/styles.css`). Always use semantic theme utility classes (e.g., `bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `border-border`, `bg-primary`) instead of arbitrary hex values.
- **Separate Component Files**: NEVER use inline `template` or `styles` inside `@Component`. Every component and page MUST split into three sibling files (`*.ts`, `*.html`, `*.css`) using `templateUrl` and `styleUrl`.
- **Testing**: Vitest (`ng test`). Keep each test in a clearly named `*.spec.ts` file beside the source file it covers (for example, `auth.service.spec.ts` beside `auth.service.ts`). Keep tests for unrelated units in separate spec files; do not combine them into a catch-all test file.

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
6. **Requested scope only**: When asked to modify one feature, change only that feature's files. Do not edit core/shared code, sibling features, or unrelated files unless explicitly requested. If the task requires a change outside the requested scope, explain why and ask for approval before editing it.

## 3. Scrum Team Ownership Boundaries
- **Core Team**: `frontend/src/app/core/`, `frontend/src/app/shared/`, `frontend/src/styles.css`.
- **Team A (Auth & Dashboard)**: `frontend/src/app/features/auth/`, `frontend/src/app/features/dashboard/`.
- **Team B (Drivers)**: `frontend/src/app/features/chauffeurs/`.
- **Team C (Vehicles)**: `frontend/src/app/features/vehicules/`.
- **Backend Team**: `backend/` and `backend/contracts/openapi.yaml`.

## 4. Git Workflow
- Before editing, sync the current branch with its remote using `git pull --ff-only`. This prevents accidental merge commits.
- If the pull fails, the branch has diverged, or local changes block the update, stop and ask before editing. Never force-pull, reset, or discard local changes.
- After completing and validating a task, inspect the changes, stage only the files in scope with explicit paths, and create one focused commit. Never use `git add .` or commit unrelated changes.

## 5. Domain Model & Authorization (Per Supplied UML)
The supplied class diagram is the domain-model reference; keep `backend/contracts/openapi.yaml` aligned with it:
- `Utilisateur`: integer `id`, `nom`, `prenom`, `email`, `motDePasse`, and `actif`; authentication and dashboard operations.
- `Administrateur` and `Chauffeur` extend `Utilisateur`. `Chauffeur` adds `cin`, `grade`, `fonction`, and `disponible`; its operations cover profile consultation, profile modification, and deactivation.
- `Role`: integer `id` and `nom`; users are associated with roles. A role is associated with access rights.
- `DroitAcces`: integer `id`, `code`, and `libelle`; supports assigning and removing access rights.
- `Vehicule`: integer `id`, `matricule`, `marque`, `modele`, `date`, and `disponible`; operations cover create, update, delete, and status consultation.

Do not treat role names such as `DIRECTEUR`, `DIRECTEUR_LOGISTIQUE`, `CHEF_DE_PARC`, or `CHAUFFEUR` as UML-defined values: the diagram models `Role.nom` as a string. Keep any application-specific authorization values clearly separate until the backend team confirms their mapping. Do not add domain fields or relationships that are absent from the UML; derived UI labels and metrics belong in response DTOs, not in the core entity model.
