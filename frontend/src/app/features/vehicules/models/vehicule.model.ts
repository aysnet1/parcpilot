export interface Vehicule {
  id: number;
  matricule: string;
  marque: string;
  modele: string;
  date: string;
  disponible: boolean;
}

export interface VehiculeInput {
  matricule: string;
  marque: string;
  modele: string;
  date: string;
  disponible: boolean;
}

export interface VehiculeEtat {
  disponible: boolean;
}

export type VehiculeAvailabilityFilter = 'all' | 'available' | 'unavailable';

export interface VehiculeFilters {
  q?: string;
  disponible?: boolean;
}
