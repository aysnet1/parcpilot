import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';

/**
 * Empty scaffold shell for the Dashboard page ("Tableau de bord").
 * Reference mockup: docs/design/mockups/02_Tableau_de_bord.png
 */
@Component({
  selector: 'pp-dashboard-page',
  imports: [TranslatePipe],
  template: `
    <section class="rounded-2xl border border-border bg-surface p-8">
      <h1 class="text-2xl font-bold text-ink">{{ 'dashboard.title' | t }}</h1>
      <p class="mt-2 text-sm text-muted">{{ 'dashboard.placeholderNote' | t }}</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {}
