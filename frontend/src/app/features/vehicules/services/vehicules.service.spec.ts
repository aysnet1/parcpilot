import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { Vehicule, VehiculeInput } from '../models/vehicule.model';
import { VehiculesService } from './vehicules.service';

describe('VehiculesService', () => {
  let service: VehiculesService;
  let httpMock: HttpTestingController;

  const sample: Vehicule = {
    id: 1,
    matricule: '214 TUN 4821',
    marque: 'Peugeot',
    modele: 'Partner',
    date: '2024-05-10',
    disponible: true,
    etat: 'DISPONIBLE',
    kilometragePhoto: null,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), VehiculesService],
    });
    service = TestBed.inject(VehiculesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('lists vehicules with query and availability params', () => {
    let result: Vehicule[] = [];
    service.list({ q: 'Peugeot', disponible: true }).subscribe((items) => {
      result = items;
    });

    const req = httpMock.expectOne(
      `${environment.apiBaseUrl}/vehicules?q=Peugeot&disponible=true`
    );
    expect(req.request.method).toBe('GET');
    req.flush([sample]);

    expect(result).toEqual([sample]);
  });

  it('creates, updates, fetches etat, and deletes a vehicule', () => {
    const payload: VehiculeInput = {
      matricule: '214 TUN 4821',
      marque: 'Peugeot',
      modele: 'Partner',
      date: '2024-05-10',
      etat: 'DISPONIBLE',
    };

    service.create(payload).subscribe((created) => {
      expect(created.id).toBe(1);
    });
    const createReq = httpMock.expectOne(`${environment.apiBaseUrl}/vehicules`);
    expect(createReq.request.method).toBe('POST');
    createReq.flush(sample);

    service.getEtat(1).subscribe((etat) => {
      expect(etat.disponible).toBe(true);
    });
    const etatReq = httpMock.expectOne(`${environment.apiBaseUrl}/vehicules/1/etat`);
    expect(etatReq.request.method).toBe('GET');
    etatReq.flush({ disponible: true, etat: 'DISPONIBLE' });

    service.update(1, { ...payload, etat: 'EN_PANNE' }).subscribe((updated) => {
      expect(updated.disponible).toBe(false);
    });
    const updateReq = httpMock.expectOne(`${environment.apiBaseUrl}/vehicules/1`);
    expect(updateReq.request.method).toBe('PUT');
    updateReq.flush({ ...sample, disponible: false, etat: 'EN_PANNE' });

    service.delete(1).subscribe();
    const deleteReq = httpMock.expectOne(`${environment.apiBaseUrl}/vehicules/1`);
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null, { status: 204, statusText: 'No Content' });
  });
});
