export type EtatVehicule = 'DISPONIBLE' | 'AFFECTE' | 'EN_MAINTENANCE' | 'EN_PANNE' | 'HORS_SERVICE';

export const ETATS_VEHICULE: readonly EtatVehicule[] = [
  'DISPONIBLE',
  'AFFECTE',
  'EN_MAINTENANCE',
  'EN_PANNE',
  'HORS_SERVICE',
];

export interface DashboardSummary {
  totalChauffeurs: number;
  chauffeursDisponibles: number;
  chauffeursIndisponibles: number;
  totalVehicules: number;
  vehiculesDisponibles: number;
  vehiculesIndisponibles: number;
  vehiculesParEtat: Record<EtatVehicule, number>;
}

export interface VehiculeApercu {
  id: number;
  matricule: string;
  marque: string;
  modele: string;
  etat: EtatVehicule;
}
