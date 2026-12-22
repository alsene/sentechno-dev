import { Diplome } from "./Diplome";
import { Etude } from "./Etude";
import { Adresse } from "./Adresse";
import { Role } from "./Role";
import { Departement } from "./Departement";

export enum EnumStatus {
  ACTIF = 'Actif',
  INACTIF = 'Inactif',
  EN_CONGE = 'En congé',
  TELETRAVAIL = 'Télétravail'
}

export enum EnumTypeContrat {
  CDI_TEMPS_PLEIN = 'CDI-Temps plein',
  CDI_TEMPS_PARTIEL = 'CDI-Temps partiel',
  CDD_TEMPS_PLEIN = 'CDD-Temps plein',
  CDD_TEMPS_PARTIEL = 'CDD-Temps partiel',
  STAGE = 'Stage',
  EN_ALTERNANCE = 'En alternance'
}

export class Employe {
  id: any;
  numero: any;
  nom: any;
  prenom: any;
  email: any;
  dateNaissance: any;
  telephone: any;
  residant: any;
  etudiant: any;
  visiteur: any;
  travailleur: any;
  citoyen: any;
  passport: any;
  carteResident: any;
  permisTravaille: any;
  piece: any;
  cvData: any;
  diplome: Diplome | null = null;
  etude: Etude | null = null;
  adresses: Array<Adresse> = [];
  dateEmbauche: any;
  soldeConges: any;
  manager: any;
  status: any;
  typeContrat: any;
  role: Role | null = null;
  departement: Departement | null = null;
}
