import { Employe } from "./Employe";

export enum LeaveStatus {
  EN_ATTENTE = 'En attente',
  APPROUVE = 'Approuvé',
  REFUSE = 'Refusé'
}

export class DemandeConge {
  id: number = 0;
  employe: Employe | null = null;
  dateDebut: string = '';
  dateFin: string = '';
  motif: string = '';
  status: LeaveStatus = LeaveStatus.EN_ATTENTE;
}
