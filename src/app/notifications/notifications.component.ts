import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { NotificationItem } from '../models/notification-model';
import { NotificationService } from '../services/notification.service';

// Cloche de notifications affichée sur tous les espaces, pour tous les rôles
@Component({
  imports: [DatePipe],
  selector: 'app-notifications',
  styleUrl: './notifications.component.css',
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  private readonly service = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly ouvert = signal(false);
  protected readonly notifications = signal<NotificationItem[]>([]);
  protected readonly nonLues = signal(0);

  ngOnInit(): void {
    this.charger();
    // Mise à jour automatique toutes les 30 secondes
    interval(30000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.charger());
  }

  protected basculer(): void {
    this.ouvert.set(!this.ouvert());
    if (this.ouvert()) {
      this.charger();
    }
  }

  protected lire(n: NotificationItem): void {
    if (n.lu) return;
    this.service.marquerLue(n.id).subscribe(() => this.charger());
  }

  protected toutLire(): void {
    this.service.toutMarquerLu().subscribe(() => this.charger());
  }

  private charger(): void {
    this.service.liste().subscribe({
      next: (res) => {
        this.notifications.set(res.notifications);
        this.nonLues.set(res.non_lues);
      },
      error: () => {
        // On ignore l'erreur : la cloche reste simplement vide
      },
    });
  }
}
