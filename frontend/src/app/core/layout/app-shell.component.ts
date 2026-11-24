import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ModuleRegistryService } from '@core/module-registry/module-registry.service';

/**
 * Minimal Layout Shell (Sidebar + Topbar + RouterOutlet).
 * Sidebar items are generated dynamically from `ModuleRegistryService`.
 * Visual polish follows docs/design/mockups/02_Tableau_de_bord.png.
 */
@Component({
  selector: 'pp-app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  template: `
    <div class="flex min-h-screen bg-canvas text-ink">
      <!-- Dynamic Sidebar -->
      <aside class="flex w-[240px] shrink-0 flex-col border-r border-border bg-surface">
        <div class="flex h-16 items-center gap-3 border-b border-border px-5">
          <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-teal font-bold text-white">
            P
          </div>
          <div class="leading-tight">
            <div class="text-sm font-bold tracking-wide text-ink">{{ 'core.app.brand' | t }}</div>
            <div class="text-[10px] font-medium tracking-wider text-muted">{{ 'core.app.subtitle' | t }}</div>
          </div>
        </div>

        <nav class="flex-1 px-3 py-5">
          <p class="mb-2 px-3 text-[11px] font-semibold tracking-wider text-subtle uppercase">
            {{ 'core.app.workspace' | t }}
          </p>
          <ul class="space-y-1">
            @for (feature of registry.workspaceNavItems(); track feature.id) {
              <li>
                <a
                  [routerLink]="['/', feature.routePath]"
                  routerLinkActive="bg-primary-soft text-primary font-semibold"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
                >
                  <span>{{ feature.navItem!.labelKey | t }}</span>
                </a>
              </li>
            }
          </ul>
        </nav>

        <div class="border-t border-border p-4">
          @if (auth.currentUser(); as user) {
            <div class="mb-3 flex items-center gap-3 rounded-xl bg-surface-subtle p-2.5">
              <div class="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                {{ user.initials }}
              </div>
              <div class="min-w-0">
                <div class="truncate text-xs font-semibold text-ink">{{ user.fullName }}</div>
                <div class="truncate text-[11px] text-muted">{{ user.roleLabel }}</div>
              </div>
            </div>
          }
          <button
            type="button"
            (click)="auth.logout()"
            class="w-full rounded-lg px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            {{ 'core.app.logout' | t }}
          </button>
        </div>
      </aside>

      <!-- Main Area -->
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="flex h-16 items-center justify-between border-b border-border bg-surface px-8">
          <div class="text-sm text-muted">{{ 'core.app.searchPlaceholder' | t }}</div>
          @if (auth.currentUser(); as user) {
            <div class="flex h-9 w-9 items-center justify-center rounded-full bg-surface-subtle text-xs font-semibold text-ink">
              {{ user.initials }}
            </div>
          }
        </header>

        <main class="flex-1 p-8">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  protected readonly registry = inject(ModuleRegistryService);
  protected readonly auth = inject(AuthService);
}
