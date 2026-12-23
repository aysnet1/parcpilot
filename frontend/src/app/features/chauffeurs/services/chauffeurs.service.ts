import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '@env/environment';
import { Observable, of, throwError } from 'rxjs';
import { Chauffeur, ChauffeurFilters, ChauffeurInput, filterDrivers } from '../models/chauffeur.model';

@Injectable({ providedIn: 'root' })
export class ChauffeursService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/chauffeurs`;
  private readonly mock = 'useMockData' in environment && environment.useMockData === true;
  private records: Chauffeur[] = [];
  private nextId = 1;

  list(filters: ChauffeurFilters = {}): Observable<Chauffeur[]> {
    if (this.mock) return of(filterDrivers(this.records, filters));
    let params = new HttpParams();
    if (filters.q?.trim()) params = params.set('q', filters.q.trim());
    if (filters.grade) params = params.set('grade', filters.grade);
    if (filters.disponible !== undefined) params = params.set('disponible', filters.disponible);
    return this.http.get<Chauffeur[]>(this.url, { params });
  }

  getById(id: number): Observable<Chauffeur> {
    if (!this.mock) return this.http.get<Chauffeur>(`${this.url}/${id}`);
    const driver = this.records.find((item) => item.id === id);
    return driver ? of(driver) : this.mockError(404);
  }

  create(data: ChauffeurInput): Observable<Chauffeur> {
    if (this.mock) return this.saveMock(data, this.nextId++);
    return this.http.post<Chauffeur>(this.url, data);
  }

  update(id: number, data: ChauffeurInput): Observable<Chauffeur> {
    if (!this.mock) return this.http.put<Chauffeur>(`${this.url}/${id}`, data);
    if (!this.records.some((item) => item.id === id)) return this.mockError(404);
    return this.saveMock(data, id);
  }

  deactivate(id: number): Observable<void> {
    if (!this.mock) return this.http.post<void>(`${this.url}/${id}/deactivation`, {});
    if (!this.records.some((item) => item.id === id)) return this.mockError(404);
    this.records = this.records.filter((item) => item.id !== id);
    return of(undefined);
  }

  private saveMock({ motDePasse, ...data }: ChauffeurInput, id: number): Observable<Chauffeur> {
    const conflict = this.records.some((item) => item.id !== id &&
      (item.cin === data.cin || item.email.toLowerCase() === data.email.toLowerCase()));
    if (conflict) return this.mockError(409);
    const driver: Chauffeur = {
      ...data, id, actif: true, role: { id: 3, nom: 'CHAUFFEUR', droitsAcces: [] },
    };
    this.records = [...this.records.filter((item) => item.id !== id), driver];
    return of(driver);
  }

  private mockError(status: number): Observable<never> {
    return throwError(() => new HttpErrorResponse({ status }));
  }
}
