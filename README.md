# PARCPILOT — Système de Gestion de Parc (Modular Angular v22 Scaffold)

Monorepo scaffold for **PARCPILOT**, structured for parallel **Scrum** teamwork with zero-conflict **Plug & Play** Angular v22 feature modules, **Tailwind CSS v4**, runtime **i18n** (French default, extensible to Arabic/English), an isolated `backend/` workspace with an OpenAPI 3.1 contract, and native English AI agent rules for **Claude** and **Gemini**.

## Repository Layout

```text
parcpilot/
├── frontend/                   # Angular v22 (Standalone, Zoneless, Signals, Tailwind CSS v4)
│   └── src/app/
│       ├── core/               # Auth session, RBAC guards, i18n engine, Module Registry, App Shell
│       ├── shared/             # Shared UI kit (owned by Core Team)
│       └── features/           # Isolated Plug & Play Scrum feature modules
│           ├── feature-registry.ts
│           ├── auth/           # Login only (no registration)
│           ├── dashboard/      # Tableau de bord (empty shell)
│           ├── chauffeurs/     # Drivers management (empty shell)
│           └── vehicules/      # Vehicles management (empty shell)
├── backend/                    # Isolated backend workspace (to be implemented later)
│   └── contracts/openapi.yaml  # API contract shared between Frontend & Backend teams
├── docs/
│   ├── design/mockups/         # 9 official UI mockup PNGs
│   └── uml/                    # UML use-case and sequence diagrams
├── .ai/rules/                  # Single Source of Truth AI rules (Native English)
├── .claude/ & CLAUDE.md        # Claude Code agent rules
└── .gemini/ & GEMINI.md        # Gemini agent rules
```

## Quick Start (Frontend)

Requires **Node.js `^22.22.3 || ^24.15.0`**.

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`. It boots directly into the empty **Se connecter** (`/login`) shell and navigates into the empty **Tableau de bord** (`/dashboard`) shell.

## Adding a New Plug & Play Module (Zero Core Changes)

1. Create `frontend/src/app/features/<module-name>/` with `manifest.ts`, `routes.ts`, `pages/`, and `i18n/fr.json`.
2. Export a `FeatureManifest` object in `manifest.ts`.
3. Add **one line** to `ENABLED_FEATURES` in `frontend/src/app/features/feature-registry.ts`.

The router, sidebar navigation, RBAC role filtering, and i18n dictionary loader pick it up automatically without modifying `core/`.
