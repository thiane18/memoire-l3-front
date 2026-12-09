import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ROLE_LABELS, NouvelUtilisateur, ServiceItem, UtilisateurAdmin } from '../../models/admin-model';
import { Role } from '../../models/auth-model';
import { Categorie, Doleance, STATUT_LABELS, Statut } from '../../models/doleance-model';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';

type Onglet = 'utilisateurs' | 'catalogue' | 'doleances';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.component.css',
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(AdminService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly roles = Object.entries(ROLE_LABELS) as [Role, string][];
  protected readonly statuts = Object.entries(STATUT_LABELS) as [Statut, string][];

  protected readonly onglet = signal<Onglet>('utilisateurs');
  protected readonly utilisateurs = signal<UtilisateurAdmin[]>([]);
  protected readonly services = signal<ServiceItem[]>([]);
  protected readonly doleances = signal<Doleance[]>([]);
  protected readonly categories = signal<Categorie[]>([]);
  protected readonly edition = signal<number | null>(null);
  protected roleEdite: Role = 'etudiant';
  protected serviceEdite = 0;
  protected readonly afficherFormulaire = signal(false);
  protected readonly chargement = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly erreur = signal<string | null>(null);

  protected readonly form = this.fb.group({
    nom: ['', [Validators.required]],
    prenom: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: ['etudiant' as Role, [Validators.required]],
    matricule: [''],
    faculte: [''],
    service_id: [0],
  });

  protected readonly formService = this.fb.group({ nom: ['', [Validators.required]] });

  protected readonly formCategorie = this.fb.group({
    libelle: ['', [Validators.required]],
    service_id: [0, [Validators.min(1)]],
  });

  ngOnInit(): void {
    this.chargerUtilisateurs();
    this.service.services().subscribe((s) => this.services.set(s));
  }

  protected libelleRole(role: Role): string {
    return ROLE_LABELS[role] ?? role;
  }

  protected libelleStatut(statut: string): string {
    return STATUT_LABELS[statut as Statut] ?? statut;
  }

  protected choisirOnglet(onglet: Onglet): void {
    this.onglet.set(onglet);
    this.message.set(null);
    this.erreur.set(null);
    if (onglet === 'doleances') {
      this.chargerDoleances();
    }
    if (onglet === 'catalogue') {
      this.chargerCatalogue();
    }
  }

  protected chargerUtilisateurs(): void {
    this.chargement.set(true);
    this.service.utilisateurs().subscribe({
      next: (liste) => {
        this.utilisateurs.set(liste);
        this.chargement.set(false);
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected chargerCatalogue(): void {
    this.service.services().subscribe((s) => this.services.set(s));
    this.service.categories().subscribe({
      next: (c) => this.categories.set(c),
      error: (err) => this.afficherErreur(err),
    });
  }

  protected ouvrirEdition(u: UtilisateurAdmin): void {
    this.roleEdite = u.role;
    this.serviceEdite = u.service?.id ?? 0;
    this.edition.set(u.id);
  }

  protected changerRoleEdite(event: Event): void {
    this.roleEdite = (event.target as HTMLSelectElement).value as Role;
  }

  protected changerServiceEdite(event: Event): void {
    this.serviceEdite = Number((event.target as HTMLSelectElement).value);
  }

  protected enregistrerRole(u: UtilisateurAdmin): void {
    this.erreur.set(null);
    const serviceId = this.roleEdite === 'responsable_service' && this.serviceEdite > 0 ? this.serviceEdite : null;
    this.service.modifierRole(u.id, this.roleEdite, serviceId).subscribe({
      next: () => {
        this.message.set(`Rôle de ${u.prenom} ${u.nom} mis à jour.`);
        this.edition.set(null);
        this.chargerUtilisateurs();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected ajouterService(): void {
    if (this.formService.invalid) {
      this.formService.markAllAsTouched();
      return;
    }
    this.erreur.set(null);
    this.service.creerService(this.formService.getRawValue().nom).subscribe({
      next: () => {
        this.message.set('Service créé.');
        this.formService.reset({ nom: '' });
        this.chargerCatalogue();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected retirerService(s: ServiceItem): void {
    if (!window.confirm(`Supprimer le service « ${s.nom} » ?`)) return;
    this.erreur.set(null);
    this.service.supprimerService(s.id).subscribe({
      next: () => {
        this.message.set('Service supprimé.');
        this.chargerCatalogue();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected ajouterCategorie(): void {
    if (this.formCategorie.invalid) {
      this.formCategorie.markAllAsTouched();
      return;
    }
    this.erreur.set(null);
    const v = this.formCategorie.getRawValue();
    this.service.creerCategorie(v.libelle, v.service_id).subscribe({
      next: () => {
        this.message.set('Catégorie créée.');
        this.formCategorie.reset({ libelle: '', service_id: 0 });
        this.chargerCatalogue();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected retirerCategorie(c: Categorie): void {
    if (!window.confirm(`Supprimer la catégorie « ${c.libelle} » ?`)) return;
    this.erreur.set(null);
    this.service.supprimerCategorie(c.id).subscribe({
      next: () => {
        this.message.set('Catégorie supprimée.');
        this.chargerCatalogue();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected chargerDoleances(statut?: string): void {
    this.chargement.set(true);
    this.service.doleances(statut || undefined).subscribe({
      next: (liste) => {
        this.doleances.set(liste);
        this.chargement.set(false);
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected changerFiltre(event: Event): void {
    this.chargerDoleances((event.target as HTMLSelectElement).value);
  }

  protected basculer(u: UtilisateurAdmin): void {
    this.erreur.set(null);
    this.service.basculerActif(u.id).subscribe({
      next: (res) => {
        this.message.set(res.actif ? `Compte de ${u.prenom} ${u.nom} activé.` : `Compte de ${u.prenom} ${u.nom} désactivé.`);
        this.chargerUtilisateurs();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  protected creer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const donnees: NouvelUtilisateur = {
      nom: v.nom,
      prenom: v.prenom,
      email: v.email,
      password: v.password,
      role: v.role,
    };
    if (v.role === 'etudiant') {
      if (v.matricule) donnees.matricule = v.matricule;
      if (v.faculte) donnees.faculte = v.faculte;
    }
    if (v.role === 'responsable_service' && v.service_id > 0) {
      donnees.service_id = v.service_id;
    }

    this.erreur.set(null);
    this.service.creer(donnees).subscribe({
      next: () => {
        this.message.set('Compte créé.');
        this.form.reset({ nom: '', prenom: '', email: '', password: '', role: 'etudiant', matricule: '', faculte: '', service_id: 0 });
        this.afficherFormulaire.set(false);
        this.chargerUtilisateurs();
      },
      error: (err) => this.afficherErreur(err),
    });
  }

  private afficherErreur(err: { error?: { message?: string } }): void {
    this.chargement.set(false);
    this.erreur.set(err.error?.message ?? 'Une erreur est survenue. Réessayez plus tard.');
  }
}
