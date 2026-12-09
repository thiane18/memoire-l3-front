export type Role = 'etudiant' | 'responsable_service' | 'administrateur' | 'recteur' | 'ministere';
export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  user: User;
}
