import { Routes } from '@angular/router';

export const PROFIL_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/profil.page').then((m) => m.ProfilPage),
  },
];
