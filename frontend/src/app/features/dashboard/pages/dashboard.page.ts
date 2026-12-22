import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ChauffeurDashboardComponent } from '../components/chauffeur-dashboard.component';
import { ChefDashboardComponent } from '../components/chef-dashboard.component';
import { DashboardSummary, VehiculeApercu } from '../models/dashboard.model';
import { DashboardService } from '../services/dashboard.service';

@Component({
  selector: 'pp-dashboard-page',
  imports: [TranslatePipe, ChefDashboardComponent, ChauffeurDashboardComponent],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly service = inject(DashboardService);
  private readonly i18n = inject(I18nService);
  protected readonly auth = inject(AuthService);

  protected readonly summary = signal<DashboardSummary | null>(null);
  protected readonly vehicules = signal<VehiculeApercu[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly isChauffeur = computed(() => this.auth.userRole() === 'CHAUFFEUR');
  protected readonly greeting = computed(() =>
    this.i18n
      .translate('dashboard.greeting')
      .replace('{{prenom}}', this.auth.currentUser()?.prenom ?? '')
  );

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      summary: this.service.getSummary(),
      vehicules: this.service.getVehicules(this.isChauffeur() ? true : undefined),
    }).subscribe({
      next: ({ summary, vehicules }) => {
        this.summary.set(summary);
        this.vehicules.set(vehicules);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(
          this.auth.extractErrorMessage(error, this.i18n.translate('dashboard.loadFailed'))
        );
      },
    });
  }
}
