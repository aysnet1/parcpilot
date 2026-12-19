import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { I18nService } from '@core/i18n/i18n.service';
import {
  Vehicule,
  VehiculeAvailabilityFilter,
  VehiculeFilters,
  VehiculeInput,
} from '../models/vehicule.model';
import { VehiculesService } from '../services/vehicules.service';

@Injectable({ providedIn: 'root' })
export class VehiculesStore {
  private readonly service = inject(VehiculesService);
  private readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);

  private readonly _vehicules = signal<Vehicule[]>([]);
  private readonly _selectedVehicule = signal<Vehicule | null>(null);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _searchQuery = signal('');
  private readonly _availabilityFilter = signal<VehiculeAvailabilityFilter>('all');

  readonly vehicules = this._vehicules.asReadonly();
  readonly selectedVehicule = this._selectedVehicule.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly error = this._error.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly availabilityFilter = this._availabilityFilter.asReadonly();

  readonly totalCount = computed(() => this._vehicules().length);
  readonly availableCount = computed(
    () => this._vehicules().filter((v) => v.disponible).length
  );
  readonly unavailableCount = computed(
    () => this._vehicules().filter((v) => !v.disponible).length
  );

  loadVehicules(): void {
    this._loading.set(true);
    this._error.set(null);

    const filters: VehiculeFilters = {};
    const q = this._searchQuery().trim();
    if (q) {
      filters.q = q;
    }
    const availability = this._availabilityFilter();
    if (availability === 'available') {
      filters.disponible = true;
    } else if (availability === 'unavailable') {
      filters.disponible = false;
    }

    this.service.list(filters).subscribe({
      next: (items) => {
        this._vehicules.set(items);
        this._loading.set(false);
      },
      error: (error: unknown) => {
        this._loading.set(false);
        this._error.set(
          this.auth.extractErrorMessage(
            error,
            this.i18n.translate('vehicules.errors.loadFailed')
          )
        );
      },
    });
  }

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
    this.loadVehicules();
  }

  setAvailabilityFilter(filter: VehiculeAvailabilityFilter): void {
    this._availabilityFilter.set(filter);
    this.loadVehicules();
  }

  loadVehiculeById(id: number): void {
    this._loading.set(true);
    this._error.set(null);

    this.service.getById(id).subscribe({
      next: (vehicule) => {
        this._selectedVehicule.set(vehicule);
        this._loading.set(false);
      },
      error: (error: unknown) => {
        this._selectedVehicule.set(null);
        this._loading.set(false);
        this._error.set(
          this.auth.extractErrorMessage(
            error,
            this.i18n.translate('vehicules.errors.notFound')
          )
        );
      },
    });
  }

  refreshVehiculeEtat(id: number): void {
    this._error.set(null);
    this.service.getEtat(id).subscribe({
      next: (etat) => {
        this._selectedVehicule.update((current) =>
          current && current.id === id
            ? { ...current, disponible: etat.disponible }
            : current
        );
        this._vehicules.update((items) =>
          items.map((item) =>
            item.id === id ? { ...item, disponible: etat.disponible } : item
          )
        );
      },
      error: (error: unknown) => {
        this._error.set(
          this.auth.extractErrorMessage(
            error,
            this.i18n.translate('vehicules.errors.loadFailed')
          )
        );
      },
    });
  }

  createVehicule(payload: VehiculeInput, onSuccess?: (vehicule: Vehicule) => void): void {
    this._saving.set(true);
    this._error.set(null);

    this.service.create(payload).subscribe({
      next: (created) => {
        this._vehicules.update((items) => [created, ...items]);
        this._saving.set(false);
        onSuccess?.(created);
      },
      error: (error: unknown) => {
        this._saving.set(false);
        this._error.set(
          this.auth.extractErrorMessage(
            error,
            this.i18n.translate('vehicules.errors.saveFailed')
          )
        );
      },
    });
  }

  updateVehicule(
    id: number,
    payload: VehiculeInput,
    onSuccess?: (vehicule: Vehicule) => void
  ): void {
    this._saving.set(true);
    this._error.set(null);

    this.service.update(id, payload).subscribe({
      next: (updated) => {
        this._vehicules.update((items) =>
          items.map((item) => (item.id === id ? updated : item))
        );
        this._selectedVehicule.update((current) =>
          current && current.id === id ? updated : current
        );
        this._saving.set(false);
        onSuccess?.(updated);
      },
      error: (error: unknown) => {
        this._saving.set(false);
        this._error.set(
          this.auth.extractErrorMessage(
            error,
            this.i18n.translate('vehicules.errors.saveFailed')
          )
        );
      },
    });
  }

  deleteVehicule(id: number, onSuccess?: () => void): void {
    this._saving.set(true);
    this._error.set(null);

    this.service.delete(id).subscribe({
      next: () => {
        this._vehicules.update((items) => items.filter((item) => item.id !== id));
        this._selectedVehicule.update((current) =>
          current && current.id === id ? null : current
        );
        this._saving.set(false);
        onSuccess?.();
      },
      error: (error: unknown) => {
        this._saving.set(false);
        this._error.set(
          this.auth.extractErrorMessage(
            error,
            this.i18n.translate('vehicules.errors.deleteFailed')
          )
        );
      },
    });
  }

  clearError(): void {
    this._error.set(null);
  }
}
