export const VEHICULE_ETATS = [
  'DISPONIBLE',
  'AFFECTE',
  'EN_MAINTENANCE',
  'EN_PANNE',
  'HORS_SERVICE',
] as const;

export type VehiculeEtatCode = (typeof VEHICULE_ETATS)[number];

export interface Vehicule {
  id: number;
  matricule: string;
  marque: string;
  modele: string;
  date: string;
  disponible: boolean;
  etat: VehiculeEtatCode;
  kilometragePhoto: string | null;
}

export interface VehiculeInput {
  matricule: string;
  marque: string;
  modele: string;
  date: string;
  etat: VehiculeEtatCode;
}

export interface VehiculeFormResult {
  payload: VehiculeInput;
  kilometragePhoto: File | null;
}

export interface MarqueModeles {
  marque: string;
  modeles: string[];
}

export interface VehiculeEtat {
  disponible: boolean;
  etat: VehiculeEtatCode;
}

export interface VehiculeFilters {
  q?: string;
  disponible?: boolean;
  etat?: VehiculeEtatCode;
}
