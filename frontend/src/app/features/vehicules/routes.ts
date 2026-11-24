import { Routes } from '@angular/router';

export const VEHICULES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/vehicules-list.page').then((m) => m.VehiculesListPage),
  },
];
