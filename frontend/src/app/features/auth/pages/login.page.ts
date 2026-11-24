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
  template: `
    <div class="flex min-h-screen items-center justify-center bg-canvas p-6">
      <section class="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <div class="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-teal font-bold text-white">
          P
        </div>
        <h1 class="text-2xl font-bold text-ink">{{ 'auth.title' | t }}</h1>
        <p class="mt-2 text-sm text-muted">{{ 'auth.subtitle' | t }}</p>
        <p class="mt-6 rounded-xl bg-surface-subtle p-4 text-xs text-muted">
          {{ 'auth.placeholderNote' | t }}
        </p>
        <button
          type="button"
          (click)="auth.enterDemoSession()"
          class="mt-6 w-full rounded-full bg-login-cta px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          {{ 'auth.submit' | t }}
        </button>
      </section>
    </div>
  `,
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
