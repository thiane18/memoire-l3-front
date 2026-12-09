import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { STATUT_LABELS, Statut, Transmission } from '../../models/doleance-model';
import { AuthService } from '../../services/auth.service';
import { MinistereService } from '../../services/ministere.service';

type Vue = 'liste' | 'detail';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-ministere-dashboard',
  styleUrl: './ministere-dashboard.component.css',
  templateUrl: './ministere-dashboard.component.html',
})
export class MinistereDashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(MinistereService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly vue = signal<Vue>('liste');
  protected readonly transmissions = signal<Transmission[]>([]);
  protected readonly selection = signal<Transmission | null>(null);
  protected readonly chargement = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly erreur = signal<string | null>(null);

  protected readonly formDecision = this.fb.group({ decision: ['', [Validators.required]] });

  ngOnInit(): void {
    this.chargerListe();
  }

  protected libelle(statut: string): string {
    return STATUT_LABELS[statut as Statut] ?? statut;
  }

  protected chargerListe(): void {
    this.chargement.set(true);
    this.service.liste().subscribe({
      next: (liste) => {
        this.transmissions.set(liste);
        this.chargement.set(false);
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected retourListe(): void {
    this.vue.set('liste');
    this.selection.set(null);
    this.erreur.set(null);
    this.chargerListe();
  }

  protected voir(t: Transmission): void {
    this.message.set(null);
    this.erreur.set(null);
    this.service.detail(t.id).subscribe({
      next: (detail) => {
        this.selection.set(detail);
        this.vue.set('detail');
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected decider(): void {
    const t = this.selection();
    if (!t) return;
    if (this.formDecision.invalid) {
      this.formDecision.markAllAsTouched();
      return;
    }
    this.erreur.set(null);
    this.service.decider(t.id, this.formDecision.getRawValue().decision).subscribe({
      next: (maj) => {
        this.selection.set(maj);
        this.formDecision.reset({ decision: '' });
        this.message.set('Décision notifiée : l\'étudiant et le Recteur ont été informés.');
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  private afficherErreur(err: { error?: { message?: string } }): void {
    this.chargement.set(false);
    this.erreur.set(err.error?.message ?? 'Une erreur est survenue. Réessayez plus tard.');
  }
}
