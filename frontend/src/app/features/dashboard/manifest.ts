import { FeatureManifest } from '@core/module-registry/feature-manifest.model';

export const DASHBOARD_MANIFEST: FeatureManifest = {
  id: 'dashboard',
  routePath: 'dashboard',
  loadChildren: () => import('./routes').then((m) => m.DASHBOARD_ROUTES),
  navItem: {
    labelKey: 'dashboard.navLabel',
    icon: 'dashboard',
    order: 1,
    section: 'workspace',
  },
  i18n: {
    namespace: 'dashboard',
    loaders: {
      fr: () => import('./i18n/fr.json'),
    },
  },
};
