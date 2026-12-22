import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Vehicule,
  VehiculeEtat,
  VehiculeFilters,
  VehiculeInput,
} from '../models/vehicule.model';

@Injectable({ providedIn: 'root' })
export class VehiculesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiBaseUrl}/vehicules`;

  list(filters?: VehiculeFilters): Observable<Vehicule[]> {
    let params = new HttpParams();
    const query = filters?.q?.trim();
    if (query) {
      params = params.set('q', query);
    }
    if (typeof filters?.disponible === 'boolean') {
      params = params.set('disponible', String(filters.disponible));
    }
    if (filters?.etat) {
      params = params.set('etat', filters.etat);
    }
    return this.http.get<Vehicule[]>(this.apiUrl, { params });
  }

  getById(id: number): Observable<Vehicule> {
    return this.http.get<Vehicule>(`${this.apiUrl}/${id}`);
  }

  getEtat(id: number): Observable<VehiculeEtat> {
    return this.http.get<VehiculeEtat>(`${this.apiUrl}/${id}/etat`);
  }

  create(payload: VehiculeInput): Observable<Vehicule> {
    return this.http.post<Vehicule>(this.apiUrl, payload);
  }

  update(id: number, payload: VehiculeInput): Observable<Vehicule> {
    return this.http.put<Vehicule>(`${this.apiUrl}/${id}`, payload);
  }

  uploadKilometragePhoto(id: number, photo: File): Observable<Vehicule> {
    const body = new FormData();
    body.append('photo', photo);
    return this.http.post<Vehicule>(`${this.apiUrl}/${id}/kilometrage-photo`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
