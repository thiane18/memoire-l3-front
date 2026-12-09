export type Statut = 'soumise' | 'en_cours' | 'resolue' | 'escaladee' | 'transmise' | 'cloturee';

// Libellés affichés à l'écran pour chaque statut
export const STATUT_LABELS: Record<Statut, string> = {
  soumise: 'Soumise',
  en_cours: 'En cours de traitement',
  resolue: 'Résolue',
  escaladee: 'Escaladée',
  transmise: 'Transmise au Ministère',
  cloturee: 'Clôturée',
};

export interface Service {
  id: number;
  nom: string;
}

export interface Categorie {
  id: number;
  libelle: string;
  service_id: number;
  service?: Service;
}

export interface PieceJointe {
  id: number;
  nom_fichier: string;
  chemin: string;
}

export interface Auteur {
  id: number;
  nom: string;
  prenom: string;
  role: string;
}

export interface Reponse {
  id: number;
  contenu: string;
  date: string;
  auteur?: Auteur;
}

export interface HistoriqueStatut {
  id: number;
  ancien_statut: string | null;
  nouveau_statut: string;
  date: string;
}

export interface Etudiant {
  id: number;
  nom: string;
  prenom: string;
  matricule: string | null;
}

export interface Escalade {
  id: number;
  niveau: number;
  date: string;
  motif: string;
  auteur?: { id: number; nom: string; prenom: string };
}

export interface Transmission {
  id: number;
  doleance_id: number;
  date: string;
  rapport: string;
  decision: string | null;
  doleance?: Doleance;
  recteur?: { id: number; nom: string; prenom: string };
}

export interface Statistiques {
  total: number;
  par_statut: Record<string, number>;
  par_categorie: { id: number; libelle: string; doleances_count: number }[];
}

export interface Doleance {
  id: number;
  numero_suivi: string;
  objet: string;
  description: string;
  date_soumission: string;
  statut: Statut;
  categorie_id: number;
  etudiant?: Etudiant;
  categorie?: Categorie;
  pieces_jointes?: PieceJointe[];
  reponses?: Reponse[];
  historique?: HistoriqueStatut[];
  escalades?: Escalade[];
  transmission?: Transmission | null;
}

export interface DoleanceForm {
  objet: string;
  description: string;
  categorie_id: number;
}
