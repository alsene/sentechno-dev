import { Diplome } from "./Diplome";
import { Etude } from "./Etude";
import { Adresse } from "./Adresse";
import { Role } from "./Role";
import { Departement } from "./Departement";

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
  responsable: any;
  manager: any;
  status: any;
  typeContrat: any;
  role: Role | null = null;
  departement: Departement | null = null;
}
