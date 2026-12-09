import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Categorie, Doleance, DoleanceForm } from '../models/doleance-model';

// Appels à l'API pour les doléances de l'étudiant connecté
@Injectable({ providedIn: 'root' })
export class DoleanceService {
  private readonly http = inject(HttpClient);

  categories(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(`${API_URL}/categories`);
  }

  liste(): Observable<Doleance[]> {
    return this.http.get<Doleance[]>(`${API_URL}/doleances`);
  }

  detail(id: number): Observable<Doleance> {
    return this.http.get<Doleance>(`${API_URL}/doleances/${id}`);
  }

  // FormData : permet d'envoyer la pièce justificative avec le formulaire
  creer(donnees: FormData): Observable<Doleance> {
    return this.http.post<Doleance>(`${API_URL}/doleances`, donnees);
  }

  modifier(id: number, donnees: DoleanceForm): Observable<Doleance> {
    return this.http.put<Doleance>(`${API_URL}/doleances/${id}`, donnees);
  }

  supprimer(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_URL}/doleances/${id}`);
  }
}
