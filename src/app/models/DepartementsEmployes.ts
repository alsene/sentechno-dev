import { Employe } from "./Employe";
export class DepartementsEmployes {
  libelle: any;
  description: any;
  responsable: any;
  nbrEmployes: any;
  nbrActifs: any;
  nbrEnConge: any;
  nbrEnTeleTravail: any;
  employes: Array<Employe> = [];
}
