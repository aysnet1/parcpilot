import { FeatureManifest } from '@core/module-registry/feature-manifest.model';
import { DASHBOARD_MANIFEST } from './dashboard/manifest';
import { CHAUFFEURS_MANIFEST } from './chauffeurs/manifest';
import { VEHICULES_MANIFEST } from './vehicules/manifest';
import { PROFIL_MANIFEST } from './profil/manifest';

/**
 * Single registration point for all Plug & Play Scrum feature modules.
 *
 * To plug in a new module (e.g. `maintenance` or `missions`):
 * 1. Create `src/app/features/<name>/` with `manifest.ts`, `routes.ts`, `pages/`, and `i18n/fr.json`.
 * 2. Import and append its manifest below.
 * Zero changes to `core/` are needed.
 */
export const ENABLED_FEATURES: readonly FeatureManifest[] = [
  DASHBOARD_MANIFEST,
  CHAUFFEURS_MANIFEST,
  VEHICULES_MANIFEST,
  PROFIL_MANIFEST,
];
