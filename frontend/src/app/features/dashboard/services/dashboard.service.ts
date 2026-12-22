import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DashboardSummary, VehiculeApercu } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiBaseUrl;

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.apiUrl}/dashboard/summary`);
  }

  getVehicules(disponible?: boolean): Observable<VehiculeApercu[]> {
    let params = new HttpParams();
    if (typeof disponible === 'boolean') {
      params = params.set('disponible', String(disponible));
    }
    return this.http.get<VehiculeApercu[]>(`${this.apiUrl}/vehicules`, { params });
  }
}
