export type UserRole =
  | 'DIRECTEUR'
  | 'DIRECTEUR_LOGISTIQUE'
  | 'CHEF_DE_PARC'
  | 'CHAUFFEUR';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  initials: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
