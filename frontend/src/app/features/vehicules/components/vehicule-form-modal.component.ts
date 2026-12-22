import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import marquesModeles from '../data/marques-modeles.json';
import {
  MarqueModeles,
  Vehicule,
  VehiculeEtatCode,
  VehiculeFormResult,
} from '../models/vehicule.model';
import { VehiculeEtatSelectComponent } from './vehicule-etat-select.component';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

@Component({
  selector: 'pp-vehicule-form-modal',
  imports: [ReactiveFormsModule, TranslatePipe, VehiculeEtatSelectComponent],
  templateUrl: './vehicule-form-modal.component.html',
  styleUrl: './vehicule-form-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculeFormModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly vehicule = input<Vehicule | null>(null);
  readonly saving = input(false);
  readonly apiError = input<string | null>(null);

  readonly save = output<VehiculeFormResult>();
  readonly cancel = output<void>();

  private readonly catalogue: MarqueModeles[] = marquesModeles;

  protected readonly form = this.fb.nonNullable.group({
    matricule: ['', [Validators.required]],
    marque: ['', [Validators.required]],
    modele: ['', [Validators.required]],
    date: ['', [Validators.required]],
    etat: ['DISPONIBLE' as VehiculeEtatCode, [Validators.required]],
  });

  private readonly selectedMarque = toSignal(this.form.controls.marque.valueChanges, {
    initialValue: '',
  });

  protected readonly marques = computed(() => {
    const names = this.catalogue.map((item) => item.marque);
    const current = this.vehicule()?.marque;
    return current && !names.includes(current) ? [current, ...names] : names;
  });

  protected readonly modeles = computed(() => {
    const marque = this.selectedMarque();
    const models = this.catalogue.find((item) => item.marque === marque)?.modeles ?? [];
    const current = this.vehicule();
    if (current && current.marque === marque && current.modele && !models.includes(current.modele)) {
      return [current.modele, ...models];
    }
    return models;
  });

  protected readonly photoFile = signal<File | null>(null);
  protected readonly photoPreview = signal<string | null>(null);
  protected readonly photoError = signal<string | null>(null);
  protected readonly photoTouched = signal(false);

  protected readonly existingPhoto = computed(() => this.vehicule()?.kilometragePhoto ?? null);
  protected readonly photoRequired = computed(() => !this.existingPhoto());

  constructor() {
    effect(() => {
      const current = this.vehicule();
      untracked(() => {
        this.form.reset({
          matricule: current?.matricule ?? '',
          marque: current?.marque ?? '',
          modele: current?.modele ?? '',
          date: current?.date ?? '',
          etat: current?.etat ?? 'DISPONIBLE',
        });
        this.clearPhoto();
        this.photoTouched.set(false);
      });
    });

    inject(DestroyRef).onDestroy(() => this.revokePreview());
  }

  protected onMarqueChange(): void {
    this.form.controls.modele.setValue('');
  }

  protected onPhotoSelected(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0] ?? null;
    this.photoTouched.set(true);
    inputElement.value = '';

    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      this.photoError.set('vehicules.errors.photoInvalid');
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      this.photoError.set('vehicules.errors.photoTooLarge');
      return;
    }

    this.revokePreview();
    this.photoError.set(null);
    this.photoFile.set(file);
    this.photoPreview.set(URL.createObjectURL(file));
  }

  protected clearPhoto(): void {
    this.revokePreview();
    this.photoFile.set(null);
    this.photoPreview.set(null);
    this.photoError.set(null);
  }

  protected onSubmit(): void {
    this.photoTouched.set(true);
    const missingPhoto = this.photoRequired() && !this.photoFile();

    if (this.form.invalid || missingPhoto || this.photoError()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.save.emit({
      payload: {
        matricule: raw.matricule.trim(),
        marque: raw.marque.trim(),
        modele: raw.modele.trim(),
        date: raw.date.trim(),
        etat: raw.etat,
      },
      kilometragePhoto: this.photoFile(),
    });
  }

  private revokePreview(): void {
    const preview = this.photoPreview();
    if (preview) {
      URL.revokeObjectURL(preview);
    }
  }
}
