import { Injectable, computed, inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { roleGuard } from '@core/auth/role.guard';
import { I18nService } from '@core/i18n/i18n.service';
import { FeatureManifest } from './feature-manifest.model';
import { FEATURE_MODULES } from './feature-registry.token';

function createI18nResolver(manifest: FeatureManifest): ResolveFn<boolean> {
  return async () => {
    if (manifest.i18n) {
      await inject(I18nService).registerScope(
        manifest.i18n.namespace,
        manifest.i18n.loaders
      );
    }
    return true;
  };
}

/**
 * Converts registered FeatureManifests into Angular lazy-loaded child routes
 * with automatic RBAC role guards and per-module i18n loading.
 */
export function buildFeatureRoutes(manifests: readonly FeatureManifest[]): Routes {
  return manifests.map((manifest) => ({
    path: manifest.routePath,
    canActivate: [roleGuard(manifest.allowedRoles)],
    resolve: { i18nReady: createI18nResolver(manifest) },
    loadChildren: manifest.loadChildren,
  }));
}

@Injectable({ providedIn: 'root' })
export class ModuleRegistryService {
  private readonly manifests = inject(FEATURE_MODULES, { optional: true }) ?? [];
  private readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);

  constructor() {
    // Preload navigation labels for registered features so sidebar renders translated items immediately.
    for (const manifest of this.manifests) {
      if (manifest.i18n) {
        void this.i18n.registerScope(manifest.i18n.namespace, manifest.i18n.loaders);
      }
    }
  }

  readonly workspaceNavItems = computed(() => {
    const role = this.auth.userRole();
    return this.manifests
      .filter((m) => Boolean(m.navItem) && (m.navItem?.section ?? 'workspace') === 'workspace')
      .filter((m) => {
        const roles = m.navItem?.allowedRoles ?? m.allowedRoles;
        return !roles || roles.length === 0 || (role !== null && roles.includes(role));
      })
      .sort((a, b) => (a.navItem?.order ?? 99) - (b.navItem?.order ?? 99));
  });
}
