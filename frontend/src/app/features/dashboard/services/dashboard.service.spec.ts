import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads the summary', () => {
    let total = -1;
    service.getSummary().subscribe((summary) => (total = summary.totalVehicules));
    httpMock.expectOne(`${environment.apiBaseUrl}/dashboard/summary`).flush({ totalVehicules: 3 });
    expect(total).toBe(3);
  });

  it('requests only available vehicles for chauffeurs', () => {
    service.getVehicules(true).subscribe();
    httpMock.expectOne(`${environment.apiBaseUrl}/vehicules?disponible=true`).flush([]);
  });
});
