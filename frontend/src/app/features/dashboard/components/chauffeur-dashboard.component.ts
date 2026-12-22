import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { DashboardSummary, ETATS_VEHICULE, VehiculeApercu } from '../models/dashboard.model';
import { EtatPillComponent } from './etat-pill.component';

@Component({
  selector: 'pp-chauffeur-dashboard',
  imports: [RouterLink, TranslatePipe, EtatPillComponent],
  templateUrl: './chauffeur-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChauffeurDashboardComponent {
  protected readonly auth = inject(AuthService);

  readonly summary = input.required<DashboardSummary>();
  readonly vehicules = input<VehiculeApercu[]>([]);

  protected readonly etats = computed(() =>
    ETATS_VEHICULE.map((etat) => ({ etat, count: this.summary().vehiculesParEtat[etat] ?? 0 }))
  );
}
