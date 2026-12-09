import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { NouvelUtilisateur, ServiceItem, UtilisateurAdmin } from '../models/admin-model';
import { Role } from '../models/auth-model';
import { Categorie, Doleance } from '../models/doleance-model';

// Appels à l'API pour l'administrateur
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  utilisateurs(): Observable<UtilisateurAdmin[]> {
    return this.http.get<UtilisateurAdmin[]>(`${API_URL}/admin/utilisateurs`);
  }

  creer(donnees: NouvelUtilisateur): Observable<UtilisateurAdmin> {
    return this.http.post<UtilisateurAdmin>(`${API_URL}/admin/utilisateurs`, donnees);
  }

  basculerActif(id: number): Observable<{ id: number; actif: boolean }> {
    return this.http.post<{ id: number; actif: boolean }>(`${API_URL}/admin/utilisateurs/${id}/actif`, {});
  }

  modifierRole(id: number, role: Role, serviceId: number | null): Observable<unknown> {
    return this.http.post(`${API_URL}/admin/utilisateurs/${id}/role`, { role, service_id: serviceId });
  }

  services(): Observable<ServiceItem[]> {
    return this.http.get<ServiceItem[]>(`${API_URL}/admin/services`);
  }

  creerService(nom: string): Observable<ServiceItem> {
    return this.http.post<ServiceItem>(`${API_URL}/admin/services`, { nom });
  }

  supprimerService(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_URL}/admin/services/${id}`);
  }

  categories(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(`${API_URL}/admin/categories`);
  }

  creerCategorie(libelle: string, serviceId: number): Observable<Categorie> {
    return this.http.post<Categorie>(`${API_URL}/admin/categories`, { libelle, service_id: serviceId });
  }

  supprimerCategorie(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_URL}/admin/categories/${id}`);
  }

  doleances(statut?: string): Observable<Doleance[]> {
    const params: Record<string, string> = statut ? { statut } : {};
    return this.http.get<Doleance[]>(`${API_URL}/admin/doleances`, { params });
  }
}
