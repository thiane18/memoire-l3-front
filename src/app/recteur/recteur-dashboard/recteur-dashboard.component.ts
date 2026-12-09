import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Doleance, STATUT_LABELS, Statistiques, Statut } from '../../models/doleance-model';
import { AuthService } from '../../services/auth.service';
import { RecteurService } from '../../services/recteur.service';

type Vue = 'liste' | 'detail';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-recteur-dashboard',
  styleUrl: './recteur-dashboard.component.css',
  templateUrl: './recteur-dashboard.component.html',
})
export class RecteurDashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(RecteurService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly vue = signal<Vue>('liste');
  protected readonly doleances = signal<Doleance[]>([]);
  protected readonly stats = signal<Statistiques | null>(null);
  protected readonly selection = signal<Doleance | null>(null);
  protected readonly filtre = signal('');
  protected readonly chargement = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly erreur = signal<string | null>(null);

  protected readonly parStatut = computed(() => Object.entries(this.stats()?.par_statut ?? {}));

  protected readonly formDecision = this.fb.group({ contenu: ['', [Validators.required]] });
  protected readonly formTransmission = this.fb.group({ rapport: ['', [Validators.required]] });

  ngOnInit(): void {
    this.chargerListe();
    this.service.statistiques().subscribe({
      next: (s) => this.stats.set(s),
      error: () => this.erreur.set('Impossible de charger les statistiques.'),
    });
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
    this.erreur.set(null);
    this.chargerListe();
    this.service.statistiques().subscribe((s) => this.stats.set(s));
  }

  protected voir(d: Doleance): void {
    this.message.set(null);
    this.erreur.set(null);
    this.service.detail(d.id).subscribe({
      next: (detail) => {
        this.selection.set(detail);
        this.vue.set('detail');
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected trancher(): void {
    const d = this.selection();
    if (!d) return;
    if (this.formDecision.invalid) {
      this.formDecision.markAllAsTouched();
      return;
    }
    this.erreur.set(null);
    this.service.trancher(d.id, this.formDecision.getRawValue().contenu).subscribe({
      next: (maj) => {
        this.selection.set(maj);
        this.formDecision.reset({ contenu: '' });
        this.message.set('Décision enregistrée : l\'étudiant a été informé.');
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected transmettre(): void {
    const d = this.selection();
    if (!d) return;
    if (this.formTransmission.invalid) {
      this.formTransmission.markAllAsTouched();
      return;
    }
    this.erreur.set(null);
    this.service.transmettre(d.id, this.formTransmission.getRawValue().rapport).subscribe({
      next: (maj) => {
        this.selection.set(maj);
        this.formTransmission.reset({ rapport: '' });
        this.message.set('Doléance transmise au Ministère.');
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  private afficherErreur(err: { error?: { message?: string } }): void {
    this.chargement.set(false);
    this.erreur.set(err.error?.message ?? 'Une erreur est survenue. Réessayez plus tard.');
  }
}
