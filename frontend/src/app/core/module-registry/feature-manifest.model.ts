import { Routes } from '@angular/router';
import { UserRole } from '@core/auth/auth.models';
import { LocaleLoader, SupportedLocale } from '@core/i18n/i18n.service';

export interface FeatureNavItem {
  labelKey: string;
  icon: 'dashboard' | 'drivers' | 'vehicles' | 'settings' | 'custom';
  order: number;
  section?: 'workspace' | 'footer';
  allowedRoles?: readonly UserRole[];
}

export interface FeatureI18nConfig {
  namespace: string;
  loaders: Partial<Record<SupportedLocale, LocaleLoader>>;
}

/**
 * Contract that every Plug & Play feature module implements in `manifest.ts`.
 * Adding a new module requires only creating its folder and appending its manifest
 * to `ENABLED_FEATURES` in `src/app/features/feature-registry.ts`.
 */
export interface FeatureManifest {
  id: string;
  routePath: string;
  loadChildren: () => Promise<Routes>;
  allowedRoles?: readonly UserRole[];
  navItem?: FeatureNavItem;
  i18n?: FeatureI18nConfig;
}
