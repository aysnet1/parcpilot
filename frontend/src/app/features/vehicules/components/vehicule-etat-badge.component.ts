import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { VehiculeEtatCode } from '../models/vehicule.model';

const ETAT_STYLES: Record<VehiculeEtatCode, { badge: string; dot: string }> = {
  DISPONIBLE: { badge: 'bg-success-bg text-success-text', dot: 'bg-success-text' },
  AFFECTE: { badge: 'bg-primary-soft text-primary', dot: 'bg-primary' },
  EN_MAINTENANCE: { badge: 'bg-warning-bg text-warning-text', dot: 'bg-warning-text' },
  EN_PANNE: { badge: 'bg-danger-bg text-danger', dot: 'bg-danger' },
  HORS_SERVICE: { badge: 'bg-neutral-bg text-neutral-text', dot: 'bg-neutral-text' },
};

@Component({
  selector: 'pp-vehicule-etat-badge',
  imports: [TranslatePipe],
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
      [class]="style().badge"
    >
      <span class="h-1.5 w-1.5 rounded-full" [class]="style().dot"></span>
      {{ 'vehicules.etats.' + etat() | t }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculeEtatBadgeComponent {
  readonly etat = input.required<VehiculeEtatCode>();

  protected readonly style = computed(() => ETAT_STYLES[this.etat()] ?? ETAT_STYLES.HORS_SERVICE);
}
