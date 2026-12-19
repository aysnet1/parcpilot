import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { environment } from '../../../environments/environment';
import { LoginResponse } from './auth.models';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const navigateByUrl = vi.fn().mockResolvedValue(true);
  let auth: AuthService;
  let httpMock: HttpTestingController;

  const mockLoginResponse: LoginResponse = {
    accessToken: 'jwt-token-123',
    user: {
      id: 1,
      nom: 'Mansour',
      prenom: 'Yasmine',
      email: 'yasmine.mansour@parc.tn',
      actif: true,
      role: {
        id: 2,
        nom: 'CHEF_DE_PARC',
        droitsAcces: [],
      },
    },
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    navigateByUrl.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService,
        { provide: Router, useValue: { navigateByUrl } },
      ],
    });
    auth = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('logs in against the backend API and navigates to dashboard', () => {
    let authenticatedEmail = '';

    auth
      .login({
        email: 'yasmine.mansour@parc.tn',
        password: 'secret',
        rememberMe: true,
      })
      .subscribe((user) => {
        authenticatedEmail = user.email;
      });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush(mockLoginResponse);

    expect(authenticatedEmail).toBe('yasmine.mansour@parc.tn');
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.userRole()).toBe('CHEF_DE_PARC');
    expect(auth.getAccessToken()).toBe('jwt-token-123');
    expect(navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });

  it('calls logout endpoint, clears session, and redirects to login', () => {
    auth
      .login({
        email: 'yasmine.mansour@parc.tn',
        password: 'secret',
      })
      .subscribe();

    httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`).flush(mockLoginResponse);

    auth.logout();

    const logoutReq = httpMock.expectOne(`${environment.apiBaseUrl}/auth/logout`);
    expect(logoutReq.request.method).toBe('POST');
    logoutReq.flush(null, { status: 204, statusText: 'No Content' });

    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.userRole()).toBeNull();
    expect(auth.getAccessToken()).toBeNull();
    expect(navigateByUrl).toHaveBeenLastCalledWith('/login');
  });
});
