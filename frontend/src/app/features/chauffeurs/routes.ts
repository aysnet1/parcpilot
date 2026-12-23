import { Routes } from '@angular/router';

export const CHAUFFEURS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/chauffeurs-list.page').then((m) => m.ChauffeursListPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/chauffeur-detail.page').then((m) => m.ChauffeurDetailPage),
  },
];
