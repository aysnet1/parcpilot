import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnInit,
  inject, input, output, signal, viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@core/auth/auth.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ChauffeurDialog, ChauffeurInput, driverCode } from '../models/chauffeur.model';

@Component({
  selector: 'pp-chauffeur-dialog',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './chauffeur-dialog.component.html',
  styleUrl: './chauffeur-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChauffeurDialogComponent implements OnInit, AfterViewInit {
  readonly action = input.required<ChauffeurDialog>();
  readonly busy = input(false);
  readonly error = input('');
  readonly cancel = output<void>();
  readonly save = output<ChauffeurInput>();
  readonly deactivate = output<void>();

  private readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  protected readonly role = inject(AuthService).userRole;
  protected readonly submitted = signal(false);
  protected readonly code = driverCode;
  protected readonly form = inject(FormBuilder).nonNullable.group({
    prenom: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    nom: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    cin: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    grade: ['', Validators.maxLength(150)],
    fonction: ['', Validators.maxLength(150)],
    disponible: [true],
    motDePasse: ['', Validators.minLength(8)],
  });

  ngOnInit(): void {
    const driver = this.action().driver;
    if (driver) this.form.patchValue(driver);
  }

  ngAfterViewInit(): void {
    this.modal().nativeElement.showModal();
  }

  protected submit(): void {
    if (this.busy()) return;
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { prenom, nom, cin, email, grade, fonction, disponible, motDePasse } = this.form.getRawValue();
    const data: ChauffeurInput = {
      prenom: prenom.trim(), nom: nom.trim(), cin, email: email.trim(),
      grade: grade.trim(), fonction: fonction.trim(), disponible,
    };
    if (this.action().mode === 'create' && this.role() === 'SUPER_ADMIN' && motDePasse) {
      data.motDePasse = motDePasse;
    }
    this.save.emit(data);
  }
}
