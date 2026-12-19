import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { environment } from '../../../../environments/environment';
import { Vehicule } from '../models/vehicule.model';
import { VehiculesStore } from './vehicules.store';

describe('VehiculesStore', () => {
  let store: VehiculesStore;
  let httpMock: HttpTestingController;

  const first: Vehicule = {
    id: 1,
    matricule: '214 TUN 4821',
    marque: 'Peugeot',
    modele: 'Partner',
    date: '2024-05-10',
    disponible: true,
  };

  const second: Vehicule = {
    id: 2,
    matricule: '198 TUN 1002',
    marque: 'Renault',
    modele: 'Kangoo',
    date: '2023-11-02',
    disponible: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        VehiculesStore,
        { provide: Router, useValue: { navigateByUrl: vi.fn() } },
      ],
    });
    store = TestBed.inject(VehiculesStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads vehicules and computes availability KPIs', () => {
    store.loadVehicules();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/vehicules`);
    req.flush([first, second]);

    expect(store.totalCount()).toBe(2);
    expect(store.availableCount()).toBe(1);
    expect(store.unavailableCount()).toBe(1);
    expect(store.loading()).toBe(false);
  });

  it('surfaces short French backend error on failed creation', () => {
    store.createVehicule({
      matricule: first.matricule,
      marque: first.marque,
      modele: first.modele,
      date: first.date,
      disponible: true,
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/vehicules`);
    req.flush(
      { detail: 'Matricule déjà utilisé.' },
      { status: 409, statusText: 'Conflict' }
    );

    expect(store.error()).toBe('Matricule déjà utilisé.');
    expect(store.saving()).toBe(false);
  });
});
