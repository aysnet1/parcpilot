import { ChangeDetectionStrategy, Component } from "@angular/core";
import { TranslatePipe } from "@core/i18n/translate.pipe";

/**
 * Empty placeholder for Scrum Team B (Gestion des chauffeurs).
 * Reference mockups: docs/design/mockups/03_Chauffeurs_Liste.png .. 07_Chauffeur_Fiche_Detaillee.png
 */
@Component({
  selector: "pp-chauffeurs-list-page",
  imports: [TranslatePipe],
  templateUrl: "./chauffeurs-list.page.html",
  styleUrl: "./chauffeurs-list.page.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChauffeursListPage {}
