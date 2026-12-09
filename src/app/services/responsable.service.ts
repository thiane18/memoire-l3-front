import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Doleance, Reponse } from '../models/doleance-model';

// Appels à l'API pour le responsable de service
@Injectable({ providedIn: 'root' })
export class ResponsableService {
  private readonly http = inject(HttpClient);

  liste(statut?: string): Observable<Doleance[]> {
    const params: Record<string, string> = statut ? { statut } : {};
    return this.http.get<Doleance[]>(`${API_URL}/responsable/doleances`, { params });
  }

  detail(id: number): Observable<Doleance> {
    return this.http.get<Doleance>(`${API_URL}/responsable/doleances/${id}`);
  }

  changerStatut(id: number, statut: 'en_cours' | 'resolue' | 'cloturee'): Observable<Doleance> {
    return this.http.post<Doleance>(`${API_URL}/responsable/doleances/${id}/statut`, { statut });
  }

  repondre(id: number, contenu: string): Observable<Reponse> {
    return this.http.post<Reponse>(`${API_URL}/responsable/doleances/${id}/reponses`, { contenu });
  }

  escalader(id: number, motif: string): Observable<Doleance> {
    return this.http.post<Doleance>(`${API_URL}/responsable/doleances/${id}/escalade`, { motif });
  }
}
