import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Transmission } from '../models/doleance-model';

// Appels à l'API pour le Ministère
@Injectable({ providedIn: 'root' })
export class MinistereService {
  private readonly http = inject(HttpClient);

  liste(): Observable<Transmission[]> {
    return this.http.get<Transmission[]>(`${API_URL}/ministere/transmissions`);
  }

  detail(id: number): Observable<Transmission> {
    return this.http.get<Transmission>(`${API_URL}/ministere/transmissions/${id}`);
  }

  decider(id: number, decision: string): Observable<Transmission> {
    return this.http.post<Transmission>(`${API_URL}/ministere/transmissions/${id}/decision`, { decision });
  }
}
