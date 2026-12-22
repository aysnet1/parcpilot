import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { VEHICULE_ETATS, VehiculeEtatCode } from '../models/vehicule.model';
import { VehiculeEtatBadgeComponent } from './vehicule-etat-badge.component';

@Component({
  selector: 'pp-vehicule-etat-select',
  imports: [TranslatePipe, VehiculeEtatBadgeComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VehiculeEtatSelectComponent),
      multi: true,
    },
  ],
  host: {
    class: 'relative block',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <button
      type="button"
      [id]="triggerId()"
      [disabled]="disabled()"
      (click)="toggle()"
      (keydown)="onTriggerKeydown($event)"
      aria-haspopup="listbox"
      [attr.aria-expanded]="open()"
      class="flex w-full items-center justify-between gap-3 rounded-[10px] border bg-surface-subtle px-3.5 py-2.5 text-left text-sm text-ink outline-none transition-colors hover:bg-surface focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
      [class.border-primary]="open()"
      [class.bg-surface]="open()"
      [class.border-border]="!open()"
    >
      @if (value(); as current) {
        <span class="flex min-w-0 items-center gap-2.5">
          <pp-vehicule-etat-badge [etat]="current" />
          <span class="truncate text-xs text-muted">{{ 'vehicules.etatHints.' + current | t }}</span>
        </span>
      } @else {
        <span class="text-muted">{{ 'vehicules.form.etatPlaceholder' | t }}</span>
      }
      <svg
        class="h-4 w-4 shrink-0 text-muted transition-transform duration-150"
        [class.rotate-180]="open()"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    @if (open()) {
      <div
        role="listbox"
        [attr.aria-labelledby]="triggerId()"
        class="etat-popover absolute right-0 left-0 z-30 mt-1.5 rounded-xl border border-border bg-surface p-1 shadow-lg"
        (keydown)="onListKeydown($event)"
      >
        @for (etat of etats; track etat; let i = $index) {
          <button
            #option
            type="button"
            role="option"
            [attr.aria-selected]="value() === etat"
            (click)="select(etat)"
            (mouseenter)="active.set(i)"
            class="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-none"
            [class.bg-surface-subtle]="active() === i"
          >
            <span class="min-w-0 flex-1">
              <pp-vehicule-etat-badge [etat]="etat" />
              <span class="mt-1 block truncate text-xs text-muted">{{ 'vehicules.etatHints.' + etat | t }}</span>
            </span>
            @if (value() === etat) {
              <svg class="h-4 w-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="m5 12 5 5 9-10" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            }
          </button>
        }
      </div>
    }
  `,
  styles: `
    .etat-popover {
      animation: etat-in 120ms ease-out;
      transform-origin: top;
    }
    @keyframes etat-in {
      from {
        opacity: 0;
        transform: translateY(-4px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehiculeEtatSelectComponent implements ControlValueAccessor {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly options = viewChildren<ElementRef<HTMLButtonElement>>('option');

  readonly triggerId = input('vehicule-etat');

  protected readonly etats = VEHICULE_ETATS;
  protected readonly value = signal<VehiculeEtatCode | null>(null);
  protected readonly open = signal(false);
  protected readonly active = signal(0);
  protected readonly disabled = signal(false);

  private onChange: (value: VehiculeEtatCode) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: VehiculeEtatCode | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: VehiculeEtatCode) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  protected toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.openList();
    }
  }

  protected select(etat: VehiculeEtatCode): void {
    this.value.set(etat);
    this.onChange(etat);
    this.close();
    this.focusTrigger();
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key) && !this.open()) {
      event.preventDefault();
      this.openList();
    }
  }

  protected onListKeydown(event: KeyboardEvent): void {
    const count = this.etats.length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveTo((this.active() + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveTo((this.active() - 1 + count) % count);
        break;
      case 'Home':
        event.preventDefault();
        this.moveTo(0);
        break;
      case 'End':
        event.preventDefault();
        this.moveTo(count - 1);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.close();
        this.focusTrigger();
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  private openList(): void {
    const index = this.etats.indexOf(this.value() ?? 'DISPONIBLE');
    this.active.set(Math.max(index, 0));
    this.open.set(true);
    setTimeout(() => this.options()[this.active()]?.nativeElement.focus());
  }

  private close(): void {
    if (this.open()) {
      this.open.set(false);
      this.onTouched();
    }
  }

  private moveTo(index: number): void {
    this.active.set(index);
    this.options()[index]?.nativeElement.focus();
  }

  private focusTrigger(): void {
    this.host.nativeElement.querySelector<HTMLButtonElement>('button')?.focus();
  }
}
