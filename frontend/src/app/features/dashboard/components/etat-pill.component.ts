import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { EtatVehicule } from '../models/dashboard.model';

export const ETAT_COLORS: Record<EtatVehicule, { pill: string; bar: string }> = {
  DISPONIBLE: { pill: 'bg-success-bg text-success-text', bar: 'bg-success-text' },
  AFFECTE: { pill: 'bg-primary-soft text-primary', bar: 'bg-primary' },
  EN_MAINTENANCE: { pill: 'bg-warning-bg text-warning-text', bar: 'bg-warning-text' },
  EN_PANNE: { pill: 'bg-danger-bg text-danger', bar: 'bg-danger' },
  HORS_SERVICE: { pill: 'bg-neutral-bg text-neutral-text', bar: 'bg-neutral-text' },
};

@Component({
  selector: 'pp-etat-pill',
  imports: [TranslatePipe],
  template: `
    <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap" [class]="colors().pill">
      <span class="h-1.5 w-1.5 rounded-full" [class]="colors().bar"></span>
      {{ 'dashboard.etats.' + etat() | t }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EtatPillComponent {
  readonly etat = input.required<EtatVehicule>();
  protected readonly colors = computed(() => ETAT_COLORS[this.etat()] ?? ETAT_COLORS.HORS_SERVICE);
}
