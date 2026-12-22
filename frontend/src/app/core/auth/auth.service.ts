import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthUser,
  LoginRequest,
  LoginResponse,
  PasswordChangeRequest,
  ProfileUpdateRequest,
  UserRole,
  UtilisateurDto,
} from './auth.models';

const TOKEN_KEY = 'parcpilot_access_token';
const USER_KEY = 'parcpilot_user';

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super administrateur',
  DIRECTEUR: 'Directeur',
  DIRECTEUR_LOGISTIQUE: 'Directeur logistique',
  CHEF_DE_PARC: 'Chef de parc',
  CHAUFFEUR: 'Chauffeur',
};

function mapUtilisateurToAuthUser(dto: UtilisateurDto): AuthUser {
  const fullName = `${dto.prenom} ${dto.nom}`.trim();
  const first = dto.prenom.trim().charAt(0).toUpperCase();
  const last = dto.nom.trim().charAt(0).toUpperCase();
  const initials = `${first}${last}` || dto.email.charAt(0).toUpperCase();
  const role = dto.role.nom;

  return {
    id: dto.id,
    nom: dto.nom,
    prenom: dto.prenom,
    fullName,
    email: dto.email,
    actif: dto.actif,
    role,
    roleLabel: ROLE_LABELS[role] ?? role,
    initials,
    droitsAcces: dto.role.droitsAcces ?? [],
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiBaseUrl}/auth`;

  private readonly _currentUser = signal<AuthUser | null>(null);
  private readonly _token = signal<string | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(
    () => this._token() !== null && this._currentUser() !== null
  );
  readonly userRole = computed<UserRole | null>(() => this._currentUser()?.role ?? null);

  constructor() {
    this.restoreSession();
  }

  getAccessToken(): string | null {
    return this._token();
  }

  login(payload: LoginRequest): Observable<AuthUser> {
    const body = {
      email: payload.email.trim(),
      password: payload.password,
    };

    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, body).pipe(
      map((response) => {
        const user = mapUtilisateurToAuthUser(response.user);
        this.persistSession(response.accessToken, user, Boolean(payload.rememberMe));
        return user;
      }),
      tap(() => {
        void this.router.navigateByUrl('/dashboard');
      })
    );
  }

  fetchMe(): Observable<AuthUser> {
    return this.http.get<UtilisateurDto>(`${this.apiUrl}/me`).pipe(
      map((dto) => mapUtilisateurToAuthUser(dto)),
      tap((user) => this.refreshStoredUser(user))
    );
  }

  private refreshStoredUser(user: AuthUser): void {
    const token = this._token();
    if (token) {
      const remember = this.readStorage(localStorage, TOKEN_KEY) !== null;
      this.persistSession(token, user, remember);
    }
  }

  updateProfile(payload: ProfileUpdateRequest): Observable<AuthUser> {
    return this.http.patch<UtilisateurDto>(`${this.apiUrl}/me`, payload).pipe(
      map((dto) => mapUtilisateurToAuthUser(dto)),
      tap((user) => this.refreshStoredUser(user))
    );
  }

  changePassword(payload: PasswordChangeRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/me/password`, payload);
  }

  logout(): void {
    const token = this._token();
    if (token) {
      this.http
        .post<void>(`${this.apiUrl}/logout`, {})
        .pipe(catchError(() => of(void 0)))
        .subscribe({
          complete: () => this.clearSession(),
        });
      return;
    }
    this.clearSession();
  }

  clearSession(): void {
    this._token.set(null);
    this._currentUser.set(null);
    this.removeStorage(localStorage);
    this.removeStorage(sessionStorage);
    void this.router.navigateByUrl('/login');
  }

  extractErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Serveur inaccessible.';
      }
      const detail = error.error?.detail;
      if (typeof detail === 'string' && detail.trim().length > 0) {
        return detail.trim();
      }
    }
    return fallback;
  }

  private persistSession(token: string, user: AuthUser, rememberMe: boolean): void {
    this._token.set(token);
    this._currentUser.set(user);
    this.removeStorage(localStorage);
    this.removeStorage(sessionStorage);

    const storage = rememberMe ? localStorage : sessionStorage;
    try {
      storage.setItem(TOKEN_KEY, token);
      storage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      return;
    }
  }

  private restoreSession(): void {
    const localToken = this.readStorage(localStorage, TOKEN_KEY);
    const localUser = this.readStorage(localStorage, USER_KEY);
    const sessionToken = this.readStorage(sessionStorage, TOKEN_KEY);
    const sessionUser = this.readStorage(sessionStorage, USER_KEY);

    const token = localToken ?? sessionToken;
    const rawUser = localToken ? localUser : sessionUser;

    if (!token || !rawUser) {
      return;
    }

    try {
      const user = JSON.parse(rawUser) as AuthUser;
      this._token.set(token);
      this._currentUser.set(user);
    } catch {
      this.removeStorage(localStorage);
      this.removeStorage(sessionStorage);
    }
  }

  private readStorage(storage: Storage, key: string): string | null {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  }

  private removeStorage(storage: Storage): void {
    try {
      storage.removeItem(TOKEN_KEY);
      storage.removeItem(USER_KEY);
    } catch {
      return;
    }
  }
}
