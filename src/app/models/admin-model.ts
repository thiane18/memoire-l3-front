import { Role } from './auth-model';

// Libellés affichés pour chaque rôle
export const ROLE_LABELS: Record<Role, string> = {
  etudiant: 'Étudiant',
  responsable_service: 'Responsable de service',
  administrateur: 'Administrateur',
  recteur: 'Recteur',
  ministere: 'Ministère',
};

export interface ServiceItem {
  id: number;
  nom: string;
}

export interface UtilisateurAdmin {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  actif: boolean;
  matricule: string | null;
  faculte: string | null;
  service?: ServiceItem | null;
}

export interface NouvelUtilisateur {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: Role;
  matricule?: string;
  faculte?: string;
  service_id?: number;
}
