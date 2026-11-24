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
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  protected readonly registry = inject(ModuleRegistryService);
  protected readonly auth = inject(AuthService);
}
