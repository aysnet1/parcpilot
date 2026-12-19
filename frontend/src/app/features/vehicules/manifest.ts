import { FeatureManifest } from '@core/module-registry/feature-manifest.model';

export const VEHICULES_MANIFEST: FeatureManifest = {
  id: 'vehicules',
  routePath: 'vehicules',
  allowedRoles: ['SUPER_ADMIN', 'CHEF_DE_PARC', 'DIRECTEUR', 'DIRECTEUR_LOGISTIQUE'],
  loadChildren: () => import('./routes').then((m) => m.VEHICULES_ROUTES),
  navItem: {
    labelKey: 'vehicules.navLabel',
    icon: 'vehicles',
    order: 3,
    section: 'workspace',
  },
  i18n: {
    namespace: 'vehicules',
    loaders: {
      fr: () => import('./i18n/fr.json'),
    },
  },
};
