import { FeatureManifest } from '@core/module-registry/feature-manifest.model';

export const CHAUFFEURS_MANIFEST: FeatureManifest = {
  id: 'chauffeurs',
  routePath: 'chauffeurs',
  allowedRoles: ['SUPER_ADMIN', 'CHEF_DE_PARC', 'DIRECTEUR', 'DIRECTEUR_LOGISTIQUE'],
  loadChildren: () => import('./routes').then((m) => m.CHAUFFEURS_ROUTES),
  navItem: {
    labelKey: 'chauffeurs.navLabel',
    icon: 'drivers',
    order: 2,
    section: 'workspace',
  },
  i18n: {
    namespace: 'chauffeurs',
    loaders: {
      fr: () => import('./i18n/fr.json'),
    },
  },
};
