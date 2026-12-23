import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ChauffeurDialogComponent } from '../components/chauffeur-dialog.component';
import { Chauffeur, driverCode } from '../models/chauffeur.model';
import { ChauffeursStore } from '../store/chauffeurs.store';

@Component({
  selector: 'pp-chauffeurs-list-page',
  imports: [RouterLink, TranslatePipe, ChauffeurDialogComponent],
  providers: [ChauffeursStore],
  templateUrl: './chauffeurs-list.page.html',
  styleUrl: './chauffeurs-list.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'menu.set(null)',
    '(document:keydown.escape)': 'menu.set(null)',
    '(window:resize)': 'menu.set(null)',
    '(window:scroll)': 'menu.set(null)',
  },
})
export class ChauffeursListPage {
  protected readonly store = inject(ChauffeursStore);
  protected readonly code = driverCode;
  protected readonly menu = signal<{ driver: Chauffeur; top: number; right: number } | null>(null);
  protected readonly metrics = computed(() => {
    const total = this.store.drivers().length;
    const available = this.store.available();
    return [
      { key: 'total', value: total },
      { key: 'ready', value: available },
      { key: 'away', value: total - available },
    ];
  });

  constructor() {
    this.store.load();
  }

  protected toggleMenu(event: MouseEvent, driver: Chauffeur): void {
    event.stopPropagation();
    if (this.menu()?.driver.id === driver.id) {
      this.menu.set(null);
      return;
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.menu.set({
      driver,
      right: Math.max(8, window.innerWidth - rect.right),
      top: rect.bottom + 144 > window.innerHeight ? rect.top - 140 : rect.bottom + 4,
    });
  }
}
