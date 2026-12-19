import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { VehiculeDeleteModalComponent } from '../components/vehicule-delete-modal.component';
import { VehiculeFormModalComponent } from '../components/vehicule-form-modal.component';
import {
  Vehicule,
  VehiculeAvailabilityFilter,
  VehiculeInput,
} from '../models/vehicule.model';
import { VehiculesStore } from '../store/vehicules.store';

@Component({
  selector: 'pp-vehicules-list-page',
  imports: [
    RouterLink,
    TranslatePipe,
    VehiculeFormModalComponent,
    VehiculeDeleteModalComponent,
  ],
  templateUrl: './vehicules-list.page.html',
  styleUrl: './vehicules-list.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculesListPage {
  protected readonly store = inject(VehiculesStore);

  protected readonly formModalOpen = signal(false);
  protected readonly editingVehicule = signal<Vehicule | null>(null);
  protected readonly deletingVehicule = signal<Vehicule | null>(null);

  constructor() {
    this.store.loadVehicules();
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.store.setSearchQuery(value);
  }

  protected setAvailability(filter: VehiculeAvailabilityFilter): void {
    this.store.setAvailabilityFilter(filter);
  }

  protected openAddModal(): void {
    this.store.clearError();
    this.editingVehicule.set(null);
    this.formModalOpen.set(true);
  }

  protected openEditModal(vehicule: Vehicule): void {
    this.store.clearError();
    this.editingVehicule.set(vehicule);
    this.formModalOpen.set(true);
  }

  protected closeFormModal(): void {
    this.formModalOpen.set(false);
    this.editingVehicule.set(null);
    this.store.clearError();
  }

  protected onSaveVehicule(payload: VehiculeInput): void {
    const editing = this.editingVehicule();
    if (editing) {
      this.store.updateVehicule(editing.id, payload, () => {
        this.formModalOpen.set(false);
        this.editingVehicule.set(null);
      });
      return;
    }

    this.store.createVehicule(payload, () => {
      this.formModalOpen.set(false);
    });
  }

  protected openDeleteModal(vehicule: Vehicule): void {
    this.store.clearError();
    this.deletingVehicule.set(vehicule);
  }

  protected closeDeleteModal(): void {
    this.deletingVehicule.set(null);
    this.store.clearError();
  }

  protected onConfirmDelete(): void {
    const target = this.deletingVehicule();
    if (!target) {
      return;
    }
    this.store.deleteVehicule(target.id, () => {
      this.deletingVehicule.set(null);
    });
  }
}
