import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { NotificationsReponse } from '../models/notification-model';

// Appels à l'API pour les notifications de l'utilisateur connecté
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);

  liste(): Observable<NotificationsReponse> {
    return this.http.get<NotificationsReponse>(`${API_URL}/notifications`);
  }

  marquerLue(id: number): Observable<{ id: number; lu: boolean }> {
    return this.http.post<{ id: number; lu: boolean }>(`${API_URL}/notifications/${id}/lue`, {});
  }

  toutMarquerLu(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${API_URL}/notifications/lues`, {});
  }
}
