export enum EmployerStatus {
  ACTIF = 'Actif',
  INACTIF = 'Inactif',
  EN_CONGE = 'En conge',
  TELETRAVAIL = 'Teletravail'
}

export enum EmployerTypeContrat {
  CDI_TEMPS_PLEIN = 'CDI-Temps plein',
  CDI_TEMPS_PARTIEL = 'CDI-Temps partiel',
  CDD_TEMPS_PLEIN = 'CDD-Temps plein',
  CDD_TEMPS_PARTIEL = 'CDD-Temps partiel',
  STAGE = 'Stage',
  EN_ALTERNANCE = 'En alternance'
}

export interface EmployerData {
  id: any;
  numero:  string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  telephone: string;
  dateEmbauche: string;
  responsable: string;
  manager: boolean;
  status: EmployerStatus | '';
  typeContrat: EmployerTypeContrat | '';
  role: RoleData | null;
  departement: DepartementData | null;
}
export interface RoleData {
  id: any;
  libelle: string;
}
export interface DepartementData {
  id: any;
  libelle: string;
}
export interface AdresseData {
  numero: string;
  rue: string;
  ville: string;
  codePostale: string;
  pays: string;
  province: string;
}

export interface InformationStatus {
  residant: boolean;
  etudiant: boolean;
  visiteur: boolean;
  travailleur: boolean;
  citoyen: boolean;
}

export interface InformationPiece {
  passport: boolean;
  carteResident: boolean;
  permisTravail: boolean;
}

export interface InformationData {
  status: InformationStatus;
  piece: InformationPiece;
}

export interface FormationEtude {
  id: any;
  libelle: string;
}

export interface FormationDiplome {
  id: any;
  libelle: string;
}

export interface FormationData {
  cv: string;
  cvFile?: File | null;
  etude: FormationEtude | null;
  diplome: FormationDiplome | null;
}

export interface EmployeurData {
  id: any;
  nom: string;
  email: string;
  telephone: string;
  numero: string;
  rue: string;
  ville: string;
  province: string;
  pays: string;
  codePostale: string;
}

export interface WorkflowEmployeData {
  employer: EmployerData;
  adresse: AdresseData;
  information: InformationData;
  formation: FormationData;
  employeur: EmployeurData;
}
