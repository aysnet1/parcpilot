import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { UserRole } from '@core/auth/auth.models';
import { AuthService } from '@core/auth/auth.service';
import { I18nService } from '@core/i18n/i18n.service';
import { provideFeatureModules } from '@core/module-registry/feature-registry.token';
import { ModuleRegistryService, buildFeatureRoutes } from '@core/module-registry/module-registry.service';
import { environment } from '@env/environment';
import { CHAUFFEURS_MANIFEST } from './manifest';

describe('Chauffeur routes', () => {
  const role = signal<UserRole>('CHEF_DE_PARC');
  const url = `${environment.apiBaseUrl}/chauffeurs`;
  const driver = {
    id: 7, prenom: 'Amine', nom: 'Ben Salem', email: 'a@example.com', cin: '01234567',
    disponible: true, grade: 'Principal', fonction: 'Transport',
  };
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    role.set('CHEF_DE_PARC');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideFeatureModules([CHAUFFEURS_MANIFEST]),
        { provide: AuthService, useValue: { userRole: role } },
        provideRouter([...buildFeatureRoutes([CHAUFFEURS_MANIFEST]), { path: 'dashboard', children: [] }]),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => http.verify());

  it('loads the French list and detail using the manifest', async () => {
    expect(TestBed.inject(ModuleRegistryService).workspaceNavItems()).toEqual([CHAUFFEURS_MANIFEST]);
    await harness.navigateByUrl('/chauffeurs');
    http.expectOne(url).flush([driver]);
    harness.detectChanges();
    const list = harness.routeNativeElement!;
    const i18n = TestBed.inject(I18nService);
    expect(list.textContent).toContain(i18n.translate('chauffeurs.list'));
    expect(list.textContent).not.toContain('chauffeurs.');
    expect(list.querySelector('tbody a')?.getAttribute('href')).toBe('/chauffeurs/7');
    const query = list.querySelector<HTMLInputElement>('input[type="search"]')!;
    query.value = 'absent';
    query.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(list.textContent).toContain(i18n.translate('chauffeurs.noResult'));
    await harness.navigateByUrl('/chauffeurs/7');
    http.expectOne(url + '/7').flush(driver);
    harness.detectChanges();
    const detail = harness.routeNativeElement!;
    expect(detail.textContent).toContain(driver.email);
    expect(detail.textContent).toContain(driver.fonction);
    expect(detail.textContent).not.toContain('chauffeurs.');
  });

  it('hides navigation and redirects drivers before loading protected data', async () => {
    role.set('CHAUFFEUR');
    expect(TestBed.inject(ModuleRegistryService).workspaceNavItems()).toEqual([]);
    await harness.navigateByUrl('/chauffeurs/7');
    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });
});
