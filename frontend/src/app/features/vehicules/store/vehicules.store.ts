import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, switchMap } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { I18nService } from '@core/i18n/i18n.service';
import { ToastService } from '@shared/services/toast.service';
import {
  Vehicule,
  VehiculeEtatCode,
  VehiculeFilters,
  VehiculeInput,
} from '../models/vehicule.model';
import { VehiculesService } from '../services/vehicules.service';

@Injectable({ providedIn: 'root' })
export class VehiculesStore {
  private readonly service = inject(VehiculesService);
  private readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  private readonly _vehicules = signal<Vehicule[]>([]);
  private readonly _selectedVehicule = signal<Vehicule | null>(null);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _searchQuery = signal('');
  private readonly _etatFilter = signal<VehiculeEtatCode | null>(null);

  readonly vehicules = this._vehicules.asReadonly();
  readonly selectedVehicule = this._selectedVehicule.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly error = this._error.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly etatFilter = this._etatFilter.asReadonly();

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
    const etat = this._etatFilter();
    if (etat) {
      filters.etat = etat;
    }

    this.service.list(filters).subscribe({
      next: (items) => {
        this._vehicules.set(items);
        this._loading.set(false);
      },
      error: (error: unknown) => {
        this._loading.set(false);
        this.fail(error, 'vehicules.errors.loadFailed');
      },
    });
  }

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
    this.loadVehicules();
  }

  setEtatFilter(etat: VehiculeEtatCode | null): void {
    this._etatFilter.set(etat);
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
        this.fail(error, 'vehicules.errors.notFound');
      },
    });
  }

  refreshVehiculeEtat(id: number): void {
    this._error.set(null);
    this.service.getEtat(id).subscribe({
      next: (etat) => {
        this._selectedVehicule.update((current) =>
          current && current.id === id
            ? { ...current, disponible: etat.disponible, etat: etat.etat }
            : current
        );
        this._vehicules.update((items) =>
          items.map((item) =>
            item.id === id ? { ...item, disponible: etat.disponible, etat: etat.etat } : item
          )
        );
        this.notify('vehicules.toast.statusRefreshed');
      },
      error: (error: unknown) => {
        this.fail(error, 'vehicules.errors.loadFailed');
      },
    });
  }

  private withPhoto(source: Observable<Vehicule>, photo: File | null): Observable<Vehicule> {
    return source.pipe(
      switchMap((vehicule) =>
        photo ? this.service.uploadKilometragePhoto(vehicule.id, photo) : of(vehicule)
      )
    );
  }

  createVehicule(
    payload: VehiculeInput,
    photo: File | null = null,
    onSuccess?: (vehicule: Vehicule) => void
  ): void {
    this._saving.set(true);
    this._error.set(null);

    this.withPhoto(this.service.create(payload), photo).subscribe({
      next: (created) => {
        this._vehicules.update((items) => [created, ...items]);
        this._saving.set(false);
        this.notify('vehicules.toast.created', created);
        onSuccess?.(created);
      },
      error: (error: unknown) => {
        this._saving.set(false);
        this.fail(error, 'vehicules.errors.saveFailed');
      },
    });
  }

  updateVehicule(
    id: number,
    payload: VehiculeInput,
    photo: File | null = null,
    onSuccess?: (vehicule: Vehicule) => void
  ): void {
    this._saving.set(true);
    this._error.set(null);

    this.withPhoto(this.service.update(id, payload), photo).subscribe({
      next: (updated) => {
        this._vehicules.update((items) =>
          items.map((item) => (item.id === id ? updated : item))
        );
        this._selectedVehicule.update((current) =>
          current && current.id === id ? updated : current
        );
        this._saving.set(false);
        this.notify('vehicules.toast.updated', updated);
        onSuccess?.(updated);
      },
      error: (error: unknown) => {
        this._saving.set(false);
        this.fail(error, 'vehicules.errors.saveFailed');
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
        this.notify('vehicules.toast.deleted');
        onSuccess?.();
      },
      error: (error: unknown) => {
        this._saving.set(false);
        this.fail(error, 'vehicules.errors.deleteFailed');
      },
    });
  }

  private notify(key: string, vehicule?: Vehicule): void {
    this.toast.success(
      this.i18n.translate(key).replace('{{matricule}}', vehicule?.matricule ?? '')
    );
  }

  private fail(error: unknown, fallbackKey: string): void {
    const message = this.auth.extractErrorMessage(error, this.i18n.translate(fallbackKey));
    this._error.set(message);
    this.toast.error(message);
  }

  clearError(): void {
    this._error.set(null);
  }
}
