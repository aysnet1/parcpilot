import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';

/**
 * Empty placeholder for Scrum Team C (Gestion des véhicules).
 * Reference mockups: docs/design/mockups/08_Vehicules_Liste.png, 10_Vehicule_Modal_Modification.png
 */
@Component({
  selector: 'pp-vehicules-list-page',
  imports: [TranslatePipe],
  template: `
    <section class="rounded-2xl border border-border bg-surface p-8">
      <h1 class="text-2xl font-bold text-ink">{{ 'vehicules.title' | t }}</h1>
      <p class="mt-2 text-sm text-muted">{{ 'vehicules.placeholderNote' | t }}</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculesListPage {}
