import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categorie, Doleance, STATUT_LABELS, Statut } from '../../models/doleance-model';
import { AuthService } from '../../services/auth.service';
import { DoleanceService } from '../../services/doleance.service';

type Vue = 'liste' | 'formulaire' | 'detail';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-etudiant-dashboard',
  styleUrl: './etudiant-dashboard.component.css',
  templateUrl: './etudiant-dashboard.component.html',
})
export class EtudiantDashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(DoleanceService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly vue = signal<Vue>('liste');
  protected readonly doleances = signal<Doleance[]>([]);
  protected readonly categories = signal<Categorie[]>([]);
  protected readonly selection = signal<Doleance | null>(null);
  protected readonly enEdition = signal(false);
  protected readonly chargement = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly erreur = signal<string | null>(null);

  protected fichier: File | null = null;

  protected readonly form = this.fb.group({
    objet: ['', [Validators.required, Validators.maxLength(255)]],
    description: ['', [Validators.required]],
    categorie_id: [0, [Validators.min(1)]],
  });

  ngOnInit(): void {
    this.chargerListe();

    console.log('Avant chargement :', this.categories());

    this.service.categories().subscribe({
      next: (categories) => {
        console.log('Données reçues :', categories);
        console.log('Nombre de catégories :', categories.length);

        this.categories.set(categories);

        console.log('Après chargement :', this.categories());
      },
      error: (err) => {
        console.error('Erreur HTTP :', err);
      }
    });
  }

  protected libelle(statut: Statut): string {
    return STATUT_LABELS[statut] ?? statut;
  }

  protected peutModifier(d: Doleance): boolean {
    return d.statut === 'soumise';
  }

  protected chargerListe(): void {
    this.chargement.set(true);
    this.service.liste().subscribe({
      next: (liste) => {
        this.doleances.set(liste);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Impossible de charger vos doléances.');
        this.chargement.set(false);
      },
    });
  }

  protected retourListe(): void {
    this.vue.set('liste');
    this.selection.set(null);
    this.erreur.set(null);
    this.chargerListe();
  }

  protected nouvelle(): void {
    this.message.set(null);
    this.erreur.set(null);
    this.enEdition.set(false);
    this.fichier = null;
    this.form.reset({ objet: '', description: '', categorie_id: 0 });
    this.vue.set('formulaire');
  }

  protected modifier(d: Doleance): void {
    this.message.set(null);
    this.erreur.set(null);
    this.enEdition.set(true);
    this.selection.set(d);
    this.form.reset({ objet: d.objet, description: d.description, categorie_id: d.categorie_id });
    this.vue.set('formulaire');
  }

  protected voir(d: Doleance): void {
    this.message.set(null);
    this.erreur.set(null);
    this.service.detail(d.id).subscribe({
      next: (detail) => {
        this.selection.set(detail);
        this.vue.set('detail');
      },
      error: () => this.erreur.set('Impossible de charger le détail de la doléance.'),
    });
  }

  protected choisirFichier(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.fichier = input.files?.[0] ?? null;
  }

  protected envoyer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.chargement.set(true);
    this.erreur.set(null);
    const valeurs = this.form.getRawValue();

    if (this.enEdition()) {
      const id = this.selection()!.id;
      this.service.modifier(id, valeurs).subscribe({
        next: () => {
          this.message.set('Doléance modifiée.');
          this.chargement.set(false);
          this.retourListe();
        },
        error: (err) => this.afficherErreur(err),
      });
      return;
    }

    const donnees = new FormData();
    donnees.append('objet', valeurs.objet);
    donnees.append('description', valeurs.description);
    donnees.append('categorie_id', String(valeurs.categorie_id));
    if (this.fichier) {
      donnees.append('piece_jointe', this.fichier);
    }

    this.service.creer(donnees).subscribe({
      next: (d) => {
        this.message.set(`Doléance enregistrée. Votre numéro de suivi : ${d.numero_suivi}`);
        this.chargement.set(false);
        this.retourListe();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected supprimer(d: Doleance): void {
    if (!window.confirm(`Supprimer la doléance ${d.numero_suivi} ?`)) {
      return;
    }
    this.service.supprimer(d.id).subscribe({
      next: () => {
        this.message.set('Doléance supprimée.');
        this.retourListe();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  private afficherErreur(err: { error?: { message?: string } }): void {
    this.chargement.set(false);
    this.erreur.set(err.error?.message ?? 'Une erreur est survenue. Réessayez plus tard.');
  }
}
