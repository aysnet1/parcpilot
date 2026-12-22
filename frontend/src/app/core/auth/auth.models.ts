export type UserRole =
  | 'SUPER_ADMIN'
  | 'DIRECTEUR'
  | 'DIRECTEUR_LOGISTIQUE'
  | 'CHEF_DE_PARC'
  | 'CHAUFFEUR';

export interface DroitAcces {
  id: number;
  code: string;
  libelle: string;
}

export interface RoleDto {
  id: number;
  nom: UserRole;
  droitsAcces: DroitAcces[];
}

export interface UtilisateurDto {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  actif: boolean;
  role: RoleDto;
}

export interface AuthUser {
  id: number;
  nom: string;
  prenom: string;
  fullName: string;
  email: string;
  actif: boolean;
  role: UserRole;
  roleLabel: string;
  initials: string;
  droitsAcces: DroitAcces[];
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  accessToken: string;
  user: UtilisateurDto;
}

export interface ProfileUpdateRequest {
  nom: string;
  prenom: string;
  email: string;
}

export interface PasswordChangeRequest {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}
