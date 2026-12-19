import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { Vehicule, VehiculeInput } from '../models/vehicule.model';

@Component({
  selector: 'pp-vehicule-form-modal',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './vehicule-form-modal.component.html',
  styleUrl: './vehicule-form-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculeFormModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly vehicule = input<Vehicule | null>(null);
  readonly saving = input(false);
  readonly apiError = input<string | null>(null);

  readonly save = output<VehiculeInput>();
  readonly cancel = output<void>();

  protected readonly form = this.fb.nonNullable.group({
    matricule: ['', [Validators.required]],
    marque: ['', [Validators.required]],
    modele: ['', [Validators.required]],
    date: ['', [Validators.required]],
    disponible: [true],
  });

  constructor() {
    effect(() => {
      const current = this.vehicule();
      if (current) {
        this.form.reset({
          matricule: current.matricule,
          marque: current.marque,
          modele: current.modele,
          date: current.date,
          disponible: current.disponible,
        });
      } else {
        this.form.reset({
          matricule: '',
          marque: '',
          modele: '',
          date: '',
          disponible: true,
        });
      }
    });
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.save.emit({
      matricule: raw.matricule.trim(),
      marque: raw.marque.trim(),
      modele: raw.modele.trim(),
      date: raw.date.trim(),
      disponible: raw.disponible,
    });
  }
}
