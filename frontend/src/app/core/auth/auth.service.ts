import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthUser, UserRole } from './auth.models';

/**
 * Scaffold-level Auth Session Service.
 * Replace stub methods with real HTTP calls against `backend/contracts/openapi.yaml`
 * once the Backend API is ready.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);

  private readonly _currentUser = signal<AuthUser | null>(null);
  private readonly _token = signal<string | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly userRole = computed<UserRole | null>(() => this._currentUser()?.role ?? null);

  getAccessToken(): string | null {
    return this._token();
  }

  /**
   * Temporary stub session for scaffold navigation testing only.
   */
  enterDemoSession(): void {
    this._token.set('scaffold-demo-token');
    this._currentUser.set({
      id: 'usr-001',
      fullName: 'Yasmine Mansour',
      email: 'yasmine.mansour@parc.tn',
      role: 'CHEF_DE_PARC',
      roleLabel: 'Chef de parc',
      initials: 'YM',
    });
    void this.router.navigateByUrl('/dashboard');
  }

  logout(): void {
    this._token.set(null);
    this._currentUser.set(null);
    void this.router.navigateByUrl('/login');
  }
}
