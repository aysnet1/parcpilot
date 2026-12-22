import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { VehiculeDeleteModalComponent } from '../components/vehicule-delete-modal.component';
import { VehiculeEtatBadgeComponent } from '../components/vehicule-etat-badge.component';
import { VehiculeFormModalComponent } from '../components/vehicule-form-modal.component';
import { VehiculeFormResult } from '../models/vehicule.model';
import { VehiculesStore } from '../store/vehicules.store';

@Component({
  selector: 'pp-vehicule-detail-page',
  imports: [
    RouterLink,
    TranslatePipe,
    VehiculeFormModalComponent,
    VehiculeDeleteModalComponent,
    VehiculeEtatBadgeComponent,
  ],
  templateUrl: './vehicule-detail.page.html',
  styleUrl: './vehicule-detail.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculeDetailPage {
  protected readonly store = inject(VehiculesStore);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly editModalOpen = signal(false);
  protected readonly deleteModalOpen = signal(false);

  constructor() {
    effect(() => {
      const numericId = Number(this.id());
      if (Number.isInteger(numericId) && numericId > 0) {
        this.store.loadVehiculeById(numericId);
      }
    });
  }

  protected refreshStatus(): void {
    const current = this.store.selectedVehicule();
    if (current) {
      this.store.refreshVehiculeEtat(current.id);
    }
  }

  protected openEditModal(): void {
    this.store.clearError();
    this.editModalOpen.set(true);
  }

  protected closeEditModal(): void {
    this.editModalOpen.set(false);
    this.store.clearError();
  }

  protected onSave(result: VehiculeFormResult): void {
    const current = this.store.selectedVehicule();
    if (!current) {
      return;
    }
    this.store.updateVehicule(current.id, result.payload, result.kilometragePhoto, () => {
      this.editModalOpen.set(false);
    });
  }

  protected openDeleteModal(): void {
    this.store.clearError();
    this.deleteModalOpen.set(true);
  }

  protected closeDeleteModal(): void {
    this.deleteModalOpen.set(false);
    this.store.clearError();
  }

  protected onConfirmDelete(): void {
    const current = this.store.selectedVehicule();
    if (!current) {
      return;
    }
    this.store.deleteVehicule(current.id, () => {
      this.deleteModalOpen.set(false);
      void this.router.navigateByUrl('/vehicules');
    });
  }
}
