import { FeatureManifest } from '@core/module-registry/feature-manifest.model';

export const PROFIL_MANIFEST: FeatureManifest = {
  id: 'profil',
  routePath: 'profil',
  allowedRoles: ['CHEF_DE_PARC', 'CHAUFFEUR', 'SUPER_ADMIN', 'DIRECTEUR', 'DIRECTEUR_LOGISTIQUE'],
  loadChildren: () => import('./routes').then((m) => m.PROFIL_ROUTES),
  navItem: {
    labelKey: 'profil.navLabel',
    icon: 'settings',
    order: 90,
    section: 'workspace',
  },
  i18n: {
    namespace: 'profil',
    loaders: {
      fr: () => import('./i18n/fr.json'),
    },
  },
};
