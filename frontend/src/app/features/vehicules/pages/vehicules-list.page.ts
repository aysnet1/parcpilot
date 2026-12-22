import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { VehiculeDeleteModalComponent } from '../components/vehicule-delete-modal.component';
import { VehiculeEtatBadgeComponent } from '../components/vehicule-etat-badge.component';
import { VehiculeFormModalComponent } from '../components/vehicule-form-modal.component';
import {
  VEHICULE_ETATS,
  Vehicule,
  VehiculeEtatCode,
  VehiculeFormResult,
} from '../models/vehicule.model';
import { VehiculesStore } from '../store/vehicules.store';

interface ActionMenuState {
  vehicule: Vehicule;
  top: number;
  right: number;
}

@Component({
  selector: 'pp-vehicules-list-page',
  imports: [
    RouterLink,
    TranslatePipe,
    VehiculeFormModalComponent,
    VehiculeDeleteModalComponent,
    VehiculeEtatBadgeComponent,
  ],
  templateUrl: './vehicules-list.page.html',
  styleUrl: './vehicules-list.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'closeMenu()',
    '(document:keydown.escape)': 'closeMenu()',
    '(window:resize)': 'closeMenu()',
    '(window:scroll)': 'closeMenu()',
  },
})
export class VehiculesListPage {
  protected readonly store = inject(VehiculesStore);

  protected readonly formModalOpen = signal(false);
  protected readonly editingVehicule = signal<Vehicule | null>(null);
  protected readonly deletingVehicule = signal<Vehicule | null>(null);
  protected readonly actionMenu = signal<ActionMenuState | null>(null);
  protected readonly etats = VEHICULE_ETATS;

  constructor() {
    this.store.loadVehicules();
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.store.setSearchQuery(value);
  }

  protected onEtatFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.store.setEtatFilter(value ? (value as VehiculeEtatCode) : null);
  }

  protected toggleMenu(vehicule: Vehicule, event: MouseEvent): void {
    event.stopPropagation();
    if (this.actionMenu()?.vehicule.id === vehicule.id) {
      this.closeMenu();
      return;
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const menuHeight = 140;
    const openUp = rect.bottom + menuHeight + 8 > window.innerHeight;
    this.actionMenu.set({
      vehicule,
      top: openUp ? rect.top - menuHeight - 4 : rect.bottom + 4,
      right: window.innerWidth - rect.right,
    });
  }

  protected closeMenu(): void {
    this.actionMenu.set(null);
  }

  protected openAddModal(): void {
    this.store.clearError();
    this.editingVehicule.set(null);
    this.formModalOpen.set(true);
  }

  protected openEditModal(vehicule: Vehicule): void {
    this.closeMenu();
    this.store.clearError();
    this.editingVehicule.set(vehicule);
    this.formModalOpen.set(true);
  }

  protected closeFormModal(): void {
    this.formModalOpen.set(false);
    this.editingVehicule.set(null);
    this.store.clearError();
  }

  protected onSaveVehicule(result: VehiculeFormResult): void {
    const editing = this.editingVehicule();
    if (editing) {
      this.store.updateVehicule(editing.id, result.payload, result.kilometragePhoto, () => {
        this.formModalOpen.set(false);
        this.editingVehicule.set(null);
      });
      return;
    }

    this.store.createVehicule(result.payload, result.kilometragePhoto, () => {
      this.formModalOpen.set(false);
    });
  }

  protected openDeleteModal(vehicule: Vehicule): void {
    this.closeMenu();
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
