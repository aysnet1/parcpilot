import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { authInterceptor } from '@core/auth/auth.interceptor';
import { provideFeatureModules } from '@core/module-registry/feature-registry.token';
import { ENABLED_FEATURES } from '@features/feature-registry';
import { buildAppRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideFeatureModules(ENABLED_FEATURES),
    provideRouter(buildAppRoutes(ENABLED_FEATURES), withComponentInputBinding()),
  ],
};
