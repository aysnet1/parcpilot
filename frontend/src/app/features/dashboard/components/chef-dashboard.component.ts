import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { DashboardSummary, ETATS_VEHICULE, VehiculeApercu } from '../models/dashboard.model';
import { ETAT_COLORS, EtatPillComponent } from './etat-pill.component';

@Component({
  selector: 'pp-chef-dashboard',
  imports: [RouterLink, TranslatePipe, EtatPillComponent],
  templateUrl: './chef-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChefDashboardComponent {
  readonly summary = input.required<DashboardSummary>();
  readonly vehicules = input<VehiculeApercu[]>([]);

  protected readonly colors = ETAT_COLORS;

  protected readonly immobilises = computed(() => {
    const parEtat = this.summary().vehiculesParEtat;
    return (parEtat.EN_PANNE ?? 0) + (parEtat.EN_MAINTENANCE ?? 0);
  });

  protected readonly tauxDisponibilite = computed(() => {
    const data = this.summary();
    return data.totalVehicules ? Math.round((data.vehiculesDisponibles / data.totalVehicules) * 100) : 0;
  });

  protected readonly repartition = computed(() => {
    const data = this.summary();
    return ETATS_VEHICULE.map((etat) => {
      const count = data.vehiculesParEtat[etat] ?? 0;
      return {
        etat,
        count,
        percent: data.totalVehicules ? Math.round((count / data.totalVehicules) * 100) : 0,
      };
    });
  });

  protected readonly recents = computed(() => this.vehicules().slice(0, 5));

  protected chauffeursHint(template: string): string {
    return template.replace('{{actifs}}', String(this.summary().chauffeursDisponibles));
  }
}
