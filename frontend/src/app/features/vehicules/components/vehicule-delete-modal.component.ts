import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { Vehicule } from '../models/vehicule.model';

@Component({
  selector: 'pp-vehicule-delete-modal',
  imports: [TranslatePipe],
  templateUrl: './vehicule-delete-modal.component.html',
  styleUrl: './vehicule-delete-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculeDeleteModalComponent {
  readonly vehicule = input.required<Vehicule>();
  readonly saving = input(false);
  readonly apiError = input<string | null>(null);

  readonly confirm = output<void>();
  readonly cancel = output<void>();
}
