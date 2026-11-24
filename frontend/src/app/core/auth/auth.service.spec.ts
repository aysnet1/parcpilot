import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { vi } from 'vitest';

describe('AuthService', () => {
  const navigateByUrl = vi.fn().mockResolvedValue(true);

  beforeEach(() => {
    navigateByUrl.mockClear();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Router, useValue: { navigateByUrl } },
      ],
    });
  });

  it('starts a demo session and navigates to the dashboard', () => {
    const auth = TestBed.inject(AuthService);

    auth.enterDemoSession();

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.userRole()).toBe('CHEF_DE_PARC');
    expect(auth.getAccessToken()).toBe('scaffold-demo-token');
    expect(navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });

  it('clears the session and navigates to login on logout', () => {
    const auth = TestBed.inject(AuthService);
    auth.enterDemoSession();

    auth.logout();

    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.userRole()).toBeNull();
    expect(auth.getAccessToken()).toBeNull();
    expect(navigateByUrl).toHaveBeenLastCalledWith('/login');
  });
});
