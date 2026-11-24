import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';

/**
 * Empty placeholder for Scrum Team C (Gestion des véhicules).
 * Reference mockups: docs/design/mockups/08_Vehicules_Liste.png, 10_Vehicule_Modal_Modification.png
 */
@Component({
  selector: 'pp-vehicules-list-page',
  imports: [TranslatePipe],
  templateUrl: './vehicules-list.page.html',
  styleUrl: './vehicules-list.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculesListPage {}
