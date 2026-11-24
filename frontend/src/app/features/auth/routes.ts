import { Routes } from '@angular/router';

/**
 * Authentication routes — Login ONLY (no register route by design).
 */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/login.page').then((m) => m.LoginPage),
  },
];
