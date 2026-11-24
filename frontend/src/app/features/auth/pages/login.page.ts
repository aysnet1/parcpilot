import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';

/**
 * Empty scaffold shell for the Login page ("Se connecter").
 * Reference mockup: docs/design/mockups/01_Connexion.png
 * Constraint: Login ONLY — no registration flow.
 */
@Component({
  selector: 'pp-login-page',
  imports: [TranslatePipe],
  templateUrl: './login.page.html',
  styleUrl: './login.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  protected readonly auth = inject(AuthService);

  constructor() {
    void inject(I18nService).registerScope('auth', {
      fr: () => import('../i18n/fr.json'),
    });
  }
}
