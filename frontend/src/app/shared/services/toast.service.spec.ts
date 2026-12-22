import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('adds toasts and removes them after their duration', () => {
    const service = TestBed.inject(ToastService);
    service.success('Enregistré', 1000);
    service.error('Erreur', 3000);

    expect(service.toasts().map((t) => t.type)).toEqual(['success', 'error']);

    vi.advanceTimersByTime(1000);
    expect(service.toasts().map((t) => t.message)).toEqual(['Erreur']);

    vi.advanceTimersByTime(2000);
    expect(service.toasts()).toEqual([]);
  });

  it('dismisses a toast manually', () => {
    const service = TestBed.inject(ToastService);
    service.info('Info');
    service.dismiss(service.toasts()[0].id);
    expect(service.toasts()).toEqual([]);
  });
});
