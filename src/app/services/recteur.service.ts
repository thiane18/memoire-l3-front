import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Doleance, Statistiques } from '../models/doleance-model';

// Appels à l'API pour le recteur
@Injectable({ providedIn: 'root' })
export class RecteurService {
  private readonly http = inject(HttpClient);

  liste(statut?: string): Observable<Doleance[]> {
    const params: Record<string, string> = statut ? { statut } : {};
    return this.http.get<Doleance[]>(`${API_URL}/recteur/doleances`, { params });
  }

  detail(id: number): Observable<Doleance> {
    return this.http.get<Doleance>(`${API_URL}/recteur/doleances/${id}`);
  }

  trancher(id: number, contenu: string): Observable<Doleance> {
    return this.http.post<Doleance>(`${API_URL}/recteur/doleances/${id}/trancher`, { contenu });
  }

  transmettre(id: number, rapport: string): Observable<Doleance> {
    return this.http.post<Doleance>(`${API_URL}/recteur/doleances/${id}/transmettre`, { rapport });
  }

  statistiques(): Observable<Statistiques> {
    return this.http.get<Statistiques>(`${API_URL}/recteur/statistiques`);
  }
}
