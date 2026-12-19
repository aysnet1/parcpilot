import { Routes } from '@angular/router';

export const VEHICULES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/vehicules-list.page').then((m) => m.VehiculesListPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/vehicule-detail.page').then((m) => m.VehiculeDetailPage),
  },
];
