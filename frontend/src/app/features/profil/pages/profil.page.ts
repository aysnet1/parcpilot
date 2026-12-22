import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { AuthService } from '@core/auth/auth.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ToastService } from '@shared/services/toast.service';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const nouveau = group.get('nouveau')?.value;
  const confirmation = group.get('confirmation')?.value;
  return nouveau && confirmation && nouveau !== confirmation ? { mismatch: true } : null;
}

@Component({
  selector: 'pp-profil-page',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './profil.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilPage {
  private readonly fb = inject(FormBuilder);
  private readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly savingInfo = signal(false);
  protected readonly savingPassword = signal(false);
  protected readonly showPasswords = signal(false);

  protected readonly infoForm = this.fb.nonNullable.group({
    prenom: [this.auth.currentUser()?.prenom ?? '', [Validators.required]],
    nom: [this.auth.currentUser()?.nom ?? '', [Validators.required]],
    email: [this.auth.currentUser()?.email ?? '', [Validators.required, Validators.email]],
  });

  protected readonly passwordForm = this.fb.nonNullable.group(
    {
      ancien: ['', [Validators.required]],
      nouveau: ['', [Validators.required, Validators.minLength(8)]],
      confirmation: ['', [Validators.required]],
    },
    { validators: passwordsMatch }
  );

  protected saveInfo(): void {
    if (this.infoForm.invalid) {
      this.infoForm.markAllAsTouched();
      return;
    }
    const raw = this.infoForm.getRawValue();
    this.savingInfo.set(true);
    this.auth
      .updateProfile({ prenom: raw.prenom.trim(), nom: raw.nom.trim(), email: raw.email.trim() })
      .subscribe({
        next: (user) => {
          this.savingInfo.set(false);
          this.infoForm.reset({ prenom: user.prenom, nom: user.nom, email: user.email });
          this.toast.success(this.i18n.translate('profil.info.success'));
        },
        error: (error: unknown) => {
          this.savingInfo.set(false);
          this.toast.error(
            this.auth.extractErrorMessage(error, this.i18n.translate('profil.errors.saveFailed'))
          );
        },
      });
  }

  protected savePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const raw = this.passwordForm.getRawValue();
    this.savingPassword.set(true);
    this.auth
      .changePassword({ ancienMotDePasse: raw.ancien, nouveauMotDePasse: raw.nouveau })
      .subscribe({
        next: () => {
          this.savingPassword.set(false);
          this.passwordForm.reset();
          this.toast.success(this.i18n.translate('profil.password.success'));
        },
        error: (error: unknown) => {
          this.savingPassword.set(false);
          this.toast.error(
            this.auth.extractErrorMessage(error, this.i18n.translate('profil.errors.passwordFailed'))
          );
        },
      });
  }
}
