import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';

/**
 * Empty scaffold shell for the Dashboard page ("Tableau de bord").
 * Reference mockup: docs/design/mockups/02_Tableau_de_bord.png
 */
@Component({
  selector: 'pp-dashboard-page',
  imports: [TranslatePipe],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {}
