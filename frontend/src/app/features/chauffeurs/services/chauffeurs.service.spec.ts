import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env/environment';
import { firstValueFrom } from 'rxjs';
import { ChauffeursService } from './chauffeurs.service';

describe('ChauffeursService', () => {
  const url = `${environment.apiBaseUrl}/chauffeurs`;
  const data = { nom: 'Ben Salem', prenom: 'Amine', email: 'a@example.com', cin: '01234567', disponible: false };
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends all three filters including false', () => {
    TestBed.inject(ChauffeursService).list({ q: ' Amine ', disponible: false, grade: 'Principal' }).subscribe();
    http.expectOne({ method: 'GET', url: url + '?q=Amine&grade=Principal&disponible=false' }).flush([]);
  });

  it('uses the driver endpoints and deactivates without deleting', () => {
    const api = TestBed.inject(ChauffeursService);
    api.create(data).subscribe();
    const creation = http.expectOne({ method: 'POST', url });
    expect(creation.request.body).toEqual(data);
    creation.flush({ ...data, id: 7 });
    api.getById(7).subscribe();
    http.expectOne({ method: 'GET', url: url + '/7' }).flush({ ...data, id: 7 });
    api.update(7, data).subscribe();
    http.expectOne({ method: 'PUT', url: url + '/7' }).flush({ ...data, id: 7 });
    api.deactivate(7).subscribe();
    http.expectOne({ method: 'POST', url: url + '/7/deactivation' }).flush(null, { status: 204, statusText: 'OK' });
  });

  it('supports mock operations without returning the password', async () => {
    const config = environment as typeof environment & { useMockData?: boolean };
    const previous = config.useMockData;
    config.useMockData = true;
    try {
      const api = TestBed.inject(ChauffeursService);
      const driver = await firstValueFrom(api.create({ ...data, motDePasse: 'example-only' }));
      expect(driver).not.toHaveProperty('motDePasse');
      await firstValueFrom(api.update(driver.id, { ...data, disponible: true }));
      expect(await firstValueFrom(api.list({ disponible: true }))).toHaveLength(1);
      await firstValueFrom(api.deactivate(driver.id));
      await expect(firstValueFrom(api.getById(driver.id))).rejects.toMatchObject({ status: 404 });
    } finally {
      if (previous === undefined) delete config.useMockData;
      else config.useMockData = previous;
    }
  });
});
