import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ChauffeurDialogComponent } from '../components/chauffeur-dialog.component';
import { driverCode } from '../models/chauffeur.model';
import { ChauffeursStore } from '../store/chauffeurs.store';

@Component({
  selector: 'pp-chauffeur-detail-page',
  imports: [RouterLink, TranslatePipe, ChauffeurDialogComponent],
  providers: [ChauffeursStore],
  templateUrl: './chauffeur-detail.page.html',
  styleUrl: './chauffeur-detail.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChauffeurDetailPage {
  protected readonly store = inject(ChauffeursStore);
  protected readonly code = driverCode;
  private readonly route = inject(ActivatedRoute);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(() => this.load());
  }

  protected load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isSafeInteger(id) && id > 0) this.store.load(id);
    else this.store.error.set('chauffeurs.missing');
  }
}
