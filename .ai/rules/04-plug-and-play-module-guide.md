# PARCPILOT — How to Plug In a New Feature Module

Follow these 4 steps to add a brand-new module (for example `maintenance` or `missions`) without touching `core/`:

1. **Create the feature folder**:
   `frontend/src/app/features/<module>/` with `manifest.ts`, `routes.ts`, `pages/`, `components/`, `services/`, `store/`, `models/`, and `i18n/fr.json`.
2. **Define `manifest.ts`**:
   Export a `FeatureManifest` specifying `id`, `routePath`, `allowedRoles`, `loadChildren`, `navItem` (`labelKey`, `icon`, `order`), and `i18n` (`namespace` + `loaders`).
3. **Register in one line**:
   Import the manifest and append it to `ENABLED_FEATURES` in `frontend/src/app/features/feature-registry.ts`.
4. **Verify**:
   - The lazy route is automatically mounted under `AppShellComponent` with `authGuard` + `roleGuard`.
   - The sidebar link automatically appears for authorized roles in `navItem.order` sequence.
   - The feature's `i18n/fr.json` dictionary is automatically loaded on activation.
