import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  Doleance,
  STATUT_LABELS,
  Statut
} from '../../models/doleance-model';
import { AuthService } from '../../services/auth.service';
import { ResponsableService } from '../../services/responsable.service';

type Vue = 'liste' | 'detail';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-responsable-dashboard',
  styleUrl: './responsable-dashboard.component.css',
  templateUrl: './responsable-dashboard.component.html',
})
export class ResponsableDashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(ResponsableService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly statuts = Object.entries(STATUT_LABELS) as [Statut, string][];

  protected readonly vue = signal<Vue>('liste');
  protected readonly doleances = signal<Doleance[]>([]);
  protected readonly selection = signal<Doleance | null>(null);
  protected readonly filtre = signal('');
  protected readonly afficherEscalade = signal(false);
  protected readonly chargement = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly erreur = signal<string | null>(null);

  protected readonly formReponse = this.fb.group({
    contenu: ['', [Validators.required]],
  });

  protected readonly formEscalade = this.fb.group({
    motif: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.chargerListe();
  }

  protected libelle(statut: string): string {
    return STATUT_LABELS[statut as Statut] ?? statut;
  }

  protected chargerListe(): void {
    this.chargement.set(true);
    this.service.liste(this.filtre() || undefined).subscribe({
      next: (liste) => {
        this.doleances.set(liste);
        this.chargement.set(false);
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected changerFiltre(event: Event): void {
    this.filtre.set((event.target as HTMLSelectElement).value);
    this.chargerListe();
  }

  protected retourListe(): void {
    this.vue.set('liste');
    this.selection.set(null);
    this.afficherEscalade.set(false);
    this.erreur.set(null);
    this.chargerListe();
  }

  protected voir(d: Doleance): void {
    this.message.set(null);
    this.erreur.set(null);
    this.afficherEscalade.set(false);
    this.service.detail(d.id).subscribe({
      next: (detail) => {
        this.selection.set(detail);
        this.vue.set('detail');
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected changerStatut(statut: 'en_cours' | 'resolue' | 'cloturee'): void {
    const d = this.selection();
    if (!d) return;
    this.erreur.set(null);
    this.service.changerStatut(d.id, statut).subscribe({
      next: (maj) => {
        this.selection.set(maj);
        this.message.set(`Statut mis à jour : ${this.libelle(maj.statut)}.`);
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected repondre(): void {
    const d = this.selection();
    if (!d) return;
    if (this.formReponse.invalid) {
      this.formReponse.markAllAsTouched();
      return;
    }
    this.erreur.set(null);
    this.service.repondre(d.id, this.formReponse.getRawValue().contenu).subscribe({
      next: () => {
        this.formReponse.reset({ contenu: '' });
        this.message.set('Réponse envoyée à l\'étudiant.');
        this.recharger(d.id);
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected escalader(): void {
    const d = this.selection();
    if (!d) return;
    if (this.formEscalade.invalid) {
      this.formEscalade.markAllAsTouched();
      return;
    }
    this.erreur.set(null);
    this.service.escalader(d.id, this.formEscalade.getRawValue().motif).subscribe({
      next: (maj) => {
        this.selection.set(maj);
        this.formEscalade.reset({ motif: '' });
        this.afficherEscalade.set(false);
        this.message.set('Doléance escaladée au Recteur.');
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  private recharger(id: number): void {
    this.service.detail(id).subscribe({
      next: (detail) => this.selection.set(detail),
      error: (err) => this.afficherErreur(err),
    });
  }

  private afficherErreur(err: { error?: { message?: string } }): void {
    this.chargement.set(false);
    this.erreur.set(err.error?.message ?? 'Une erreur est survenue. Réessayez plus tard.');
  }
}
