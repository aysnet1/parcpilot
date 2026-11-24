import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';

/**
 * Empty placeholder for Scrum Team B (Gestion des chauffeurs).
 * Reference mockups: docs/design/mockups/03_Chauffeurs_Liste.png .. 07_Chauffeur_Fiche_Detaillee.png
 */
@Component({
  selector: 'pp-chauffeurs-list-page',
  imports: [TranslatePipe],
  template: `
    <section class="rounded-2xl border border-border bg-surface p-8">
      <h1 class="text-2xl font-bold text-ink">{{ 'chauffeurs.title' | t }}</h1>
      <p class="mt-2 text-sm text-muted">{{ 'chauffeurs.placeholderNote' | t }}</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChauffeursListPage {}
