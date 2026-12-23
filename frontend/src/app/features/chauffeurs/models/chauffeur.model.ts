import { UtilisateurDto } from '@core/auth/auth.models';

export interface Chauffeur extends UtilisateurDto {
  cin: string;
  grade?: string;
  fonction?: string;
  disponible: boolean;
}

export type ChauffeurInput = Omit<Chauffeur, 'id' | 'role' | 'actif'> & {
  motDePasse?: string;
};

export interface ChauffeurFilters {
  q?: string;
  grade?: string;
  disponible?: boolean;
}

export type ChauffeurDialog =
  | { mode: 'create'; driver: null }
  | { mode: 'edit' | 'deactivate'; driver: Chauffeur };

export function filterDrivers(drivers: Chauffeur[], filters: ChauffeurFilters): Chauffeur[] {
  const terms = filters.q?.trim().toLowerCase().split(/\s+/) ?? [];
  return drivers.filter((driver) => {
    const text = [driver.prenom, driver.nom, driver.cin].join(' ').toLowerCase();
    return terms.every((term) => text.includes(term))
      && (!filters.grade || driver.grade?.toLowerCase() === filters.grade.toLowerCase())
      && (filters.disponible === undefined || driver.disponible === filters.disponible);
  });
}

export function driverCode(id: number): string {
  return 'CH-' + String(id).padStart(3, '0');
}
