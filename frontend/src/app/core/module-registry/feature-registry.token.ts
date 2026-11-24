import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';
import { FeatureManifest } from './feature-manifest.model';

export const FEATURE_MODULES = new InjectionToken<readonly FeatureManifest[]>(
  'PARCPILOT_FEATURE_MODULES'
);

export function provideFeatureModules(
  manifests: readonly FeatureManifest[]
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: FEATURE_MODULES,
      useValue: manifests,
    },
  ]);
}
