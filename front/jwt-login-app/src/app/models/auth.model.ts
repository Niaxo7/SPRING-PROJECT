export interface LoginRequest {
  userEmail: string;
  password: string;
}

export interface SignupRequest {
  firstName: string;
  lastName: string;
  userEmail: string;
  password: string;
  telephone?: string;
  role: Role;
  // Etudiant
  filiere?: string;
  niveau?: string;
  // Enseignant
  departement?: string;
  // Technicien
  specialite?: string;
  // PersonnelAdministratif
  service?: string;
  direction?: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  userEmail?: string;
  telephone?: string;
  filiere?: string;
  niveau?: string;
  departement?: string;
  specialite?: string;
  service?: string;
  direction?: string;
}

export interface UserProfileResponse {
  id: number;
  firstName: string;
  lastName: string;
  userEmail: string;
  telephone?: string;
  role: Role;
  // Etudiant
  filiere?: string;
  niveau?: string;
  // Enseignant
  departement?: string;
  impactPedagogique?: boolean;
  // Technicien
  specialite?: string;
  disponible?: boolean;
  // ResponsableTechnique
  zone?: string;
  // AdminiSysteme
  niveauAcces?: number;
  // PersonnelAdministratif
  service?: string;
  direction?: string;
}

export type Role =
  | 'Etudiant'
  | 'Enseignant'
  | 'PersonnelAdministratif'
  | 'Technicien'
  | 'ResponsableTechnique'
  | 'AdminiSysteme';

export const ALL_ROLES: Role[] = [
  'Etudiant',
  'Enseignant',
  'PersonnelAdministratif',
  'Technicien',
  'ResponsableTechnique',
  'AdminiSysteme',
];

export interface DecodedToken {
  sub?: string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}
