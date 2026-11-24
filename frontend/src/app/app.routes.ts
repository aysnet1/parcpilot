import { Routes } from '@angular/router';
import { authGuard } from '@core/auth/auth.guard';
import { AppShellComponent } from '@core/layout/app-shell.component';
import { buildFeatureRoutes } from '@core/module-registry/module-registry.service';
import { FeatureManifest } from '@core/module-registry/feature-manifest.model';

/**
 * Core application router.
 * Feature modules are mounted dynamically from `ENABLED_FEATURES` so adding
 * or removing a Scrum team's module NEVER requires modifying this file.
 */
export function buildAppRoutes(features: readonly FeatureManifest[]): Routes {
  return [
    {
      path: 'login',
      loadChildren: () => import('@features/auth/routes').then((m) => m.AUTH_ROUTES),
    },
    {
      path: '',
      component: AppShellComponent,
      canActivate: [authGuard],
      children: [
        ...buildFeatureRoutes(features),
        {
          path: '',
          pathMatch: 'full',
          redirectTo: 'dashboard',
        },
      ],
    },
    {
      path: '**',
      redirectTo: 'dashboard',
    },
  ];
}
