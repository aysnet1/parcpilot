import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ToastService, ToastType } from '../services/toast.service';

@Component({
  selector: 'pp-toast-container',
  imports: [TranslatePipe],
  template: `
    <div
      class="pointer-events-none fixed top-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast-enter pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface p-3.5 shadow-lg"
          [class]="styles[toast.type].card"
          [attr.role]="toast.type === 'error' ? 'alert' : 'status'"
        >
          <span
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
            [class]="styles[toast.type].icon"
          >
            @switch (toast.type) {
              @case ('success') {
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="m5 12 5 5 9-10" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              }
              @case ('error') {
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M12 7v6m0 4h.01" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              }
              @default {
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M12 11v6m0-10h.01" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              }
            }
          </span>
          <p class="min-w-0 flex-1 pt-1 text-sm font-medium text-ink">{{ toast.message }}</p>
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            class="rounded-md p-1 text-subtle transition-colors hover:bg-surface-subtle hover:text-ink"
            [attr.aria-label]="'core.common.close' | t"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-enter {
      animation: toast-in 180ms ease-out;
    }
    @keyframes toast-in {
      from {
        opacity: 0;
        transform: translateY(-8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  protected readonly toastService = inject(ToastService);

  protected readonly styles: Record<ToastType, { card: string; icon: string }> = {
    success: { card: 'border-success-text/25', icon: 'bg-success-bg text-success-text' },
    error: { card: 'border-danger/25', icon: 'bg-danger-bg text-danger' },
    info: { card: 'border-primary/25', icon: 'bg-primary-soft text-primary' },
  };
}
