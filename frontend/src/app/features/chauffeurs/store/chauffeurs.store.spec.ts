import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '@env/environment';
import { ChauffeursStore } from './chauffeurs.store';

describe('ChauffeursStore', () => {
  const url = `${environment.apiBaseUrl}/chauffeurs`;
  const data = { prenom: 'Amine', nom: 'Ben Salem', cin: '01234567', email: 'a@example.com', grade: 'A', disponible: true };
  let store: ChauffeursStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), ChauffeursStore],
    });
    store = TestBed.inject(ChauffeursStore);
    http = TestBed.inject(HttpTestingController);
    store.load();
    http.expectOne(url).flush([
      { ...data, id: 1 },
      { ...data, id: 2, prenom: 'Meriem', cin: '22222222', grade: 'B', disponible: false },
    ]);
  });

  afterEach(() => http.verify());

  it('keeps totals and grades independent of active filters', () => {
    store.query.set('AMINE Ben');
    store.grade.set('A');
    store.status.set('true');
    expect(store.filtered().map((driver) => driver.id)).toEqual([1]);
    store.status.set('false');
    expect(store.filtered()).toEqual([]);
    expect(store.grades()).toEqual(['A', 'B']);
    expect(store.available()).toBe(1);
    store.reset();
    store.query.set('2222');
    expect(store.filtered().map((driver) => driver.id)).toEqual([2]);
  });

  it('keeps a conflicting edit open, then refreshes availability after a successful edit', () => {
    store.open({ mode: 'edit', driver: store.drivers()[0] });
    store.save(data);
    http.expectOne(url + '/1').flush({}, { status: 409, statusText: 'Conflict' });
    expect(store.dialogError()).toBe('chauffeurs.duplicate');
    expect(store.dialog()).not.toBeNull();
    store.save({ ...data, disponible: false });
    http.expectOne(url + '/1').flush({ ...data, id: 1, disponible: false });
    expect(store.dialog()).toBeNull();
    expect(store.available()).toBe(0);
  });

  it('removes the driver only after confirmation from the API', () => {
    store.open({ mode: 'deactivate', driver: store.drivers()[0] });
    store.deactivate();
    store.deactivate();
    expect(store.drivers().length).toBe(2);
    http.expectOne(url + '/1/deactivation').flush(null, { status: 204, statusText: 'OK' });
    expect(store.drivers().map((driver) => driver.id)).toEqual([2]);
  });
});
