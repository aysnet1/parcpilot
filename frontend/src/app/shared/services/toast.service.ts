import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

const DEFAULT_DURATION = 4000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toasts = signal<Toast[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 1;

  readonly toasts = this._toasts.asReadonly();

  success(message: string, duration = DEFAULT_DURATION): void {
    this.show('success', message, duration);
  }

  error(message: string, duration = 6000): void {
    this.show('error', message, duration);
  }

  info(message: string, duration = DEFAULT_DURATION): void {
    this.show('info', message, duration);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this._toasts.update((items) => items.filter((toast) => toast.id !== id));
  }

  private show(type: ToastType, message: string, duration: number): void {
    const id = this.nextId++;
    this._toasts.update((items) => [...items, { id, type, message }].slice(-5));
    this.timers.set(
      id,
      setTimeout(() => this.dismiss(id), duration)
    );
  }
}
