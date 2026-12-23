import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Subject, catchError, map, of, switchMap } from 'rxjs';
import { Chauffeur, ChauffeurDialog, ChauffeurInput, filterDrivers } from '../models/chauffeur.model';
import { ChauffeursService } from '../services/chauffeurs.service';

@Injectable()
export class ChauffeursStore {
  private readonly api = inject(ChauffeursService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly request = new Subject<number | undefined>();
  private detailId?: number;

  readonly drivers = signal<Chauffeur[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly saving = signal(false);
  readonly dialog = signal<ChauffeurDialog | null>(null);
  readonly dialogError = signal('');
  readonly query = signal('');
  readonly grade = signal('');
  readonly status = signal('');
  readonly grades = computed(() =>
    [...new Set(this.drivers().map((item) => item.grade || '').filter(Boolean))].sort()
  );
  readonly filtered = computed(() => filterDrivers(this.drivers(), {
    q: this.query(),
    grade: this.grade(),
    disponible: this.status() ? this.status() === 'true' : undefined,
  }));
  readonly available = computed(() => this.drivers().filter((item) => item.disponible).length);

  constructor() {
    this.request.pipe(
      switchMap((id) => {
        const result = id === undefined ? this.api.list() : this.api.getById(id).pipe(map((item) => [item]));
        return result.pipe(catchError((error) => {
          this.error.set(error.status === 404 ? 'chauffeurs.missing' : 'chauffeurs.loadError');
          return of([]);
        }));
      }),
      takeUntilDestroyed(),
    ).subscribe((items) => {
      this.drivers.set(items);
      this.loading.set(false);
    });
  }

  load(id?: number): void {
    this.detailId = id;
    this.error.set('');
    this.dialog.set(null);
    this.loading.set(true);
    this.request.next(id);
  }

  reset(): void {
    this.query.set('');
    this.status.set('');
    this.grade.set('');
  }

  open(dialog: ChauffeurDialog): void {
    this.dialogError.set('');
    this.dialog.set(dialog);
  }

  save(data: ChauffeurInput): void {
    const dialog = this.dialog();
    if (!dialog || dialog.mode === 'deactivate' || this.saving()) return;
    this.saving.set(true);
    const result = dialog.driver ? this.api.update(dialog.driver.id, data) : this.api.create(data);
    result.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (driver) => {
        this.drivers.update((items) => [driver, ...items.filter((item) => item.id !== driver.id)]
          .sort((a, b) => (a.prenom + ' ' + a.nom).localeCompare(b.prenom + ' ' + b.nom)));
        if (dialog.mode === 'create') this.reset();
        this.finish();
      },
      error: (error) => this.fail(error.status),
    });
  }

  deactivate(): void {
    const dialog = this.dialog();
    if (dialog?.mode !== 'deactivate' || this.saving()) return;
    this.saving.set(true);
    this.api.deactivate(dialog.driver.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.drivers.update((items) => items.filter((item) => item.id !== dialog.driver.id));
        this.finish();
        if (this.detailId !== undefined) void this.router.navigate(['/chauffeurs']);
      },
      error: (error) => this.fail(error.status),
    });
  }

  private finish(): void {
    if (!this.grades().includes(this.grade())) this.grade.set('');
    this.saving.set(false);
    this.dialog.set(null);
  }

  private fail(status: number): void {
    this.saving.set(false);
    const errors: Record<number, string> = {
      400: 'chauffeurs.invalid', 403: 'chauffeurs.forbidden',
      404: 'chauffeurs.missing', 409: 'chauffeurs.duplicate',
    };
    this.dialogError.set(errors[status] ?? 'chauffeurs.saveError');
  }
}
