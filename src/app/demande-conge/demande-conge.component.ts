import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { firstValueFrom } from 'rxjs';
import { AppShellComponent } from '../components/app-shell.component';
import { DemandeConge, LeaveStatus } from '../models/DemandeConge';
import { Departement } from '../models/Departement';
import { Role } from '../models/Role';
import { DemandeCongeService } from '../services/parametrage/demande-conge.service';
import { WorkflowEmployeService } from '../services/workflow-employe.service';
import { ToastService } from '../services/toast.service';
import { WorkflowEmployeData } from '../workflow-employe/workflow-employe.model';

interface DemandeStep {
  key: string;
  label: string;
  hint: string;
}

export interface EmployeOption {
  id: any;
  numero: string;
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
  role: Role | null;
  departement: Departement | null;
}

@Component({
  selector: 'app-demande-conge',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideDynamicIcon, AppShellComponent],
  templateUrl: './demande-conge.component.html',
  styleUrl: './demande-conge.component.css'
})
export class DemandeCongeComponent implements OnInit {
  private readonly demandeService = inject(DemandeCongeService);
  private readonly workflowEmployeService = inject(WorkflowEmployeService);
  private readonly toast = inject(ToastService);

   readonly statuts = [LeaveStatus.EN_ATTENTE, LeaveStatus.APPROUVE, LeaveStatus.REFUSE];
  readonly steps: DemandeStep[] = [
    { key: 'employe', label: 'Employé', hint: 'Sélectionner l employé concerné par la demande.' },
    { key: 'demande', label: 'Demande', hint: 'Renseigner la période et le motif de la demande.' },
    { key: 'recapitulatif', label: 'Récapitulatif', hint: 'Vérifier les informations avant soumission.' }
  ];

  currentStep = 0;
  demande: DemandeConge = new DemandeConge();
  isEditing = false;
  isSubmitting = false;
  submitError = '';

  employes: EmployeOption[] = [];
  isLoadingEmployes = false;
  employesError = '';

  demandes: DemandeConge[] = [];
  isLoadingDemandes = false;
  demandesError = '';
  pageSize = 10;
  currentPage = 1;

  ngOnInit(): void {
    this.loadEmployes();
    this.loadDemandes();
  }

  loadEmployes(): void {
    this.isLoadingEmployes = true;
    this.employesError = '';

    this.workflowEmployeService.getDossiersEmployes(true).subscribe({
      next: (dossiers) => {
        this.employes = (dossiers ?? [])
          .map((dossier) => this.toEmployeOption(dossier))
          .filter((item): item is EmployeOption => item !== null);
        this.isLoadingEmployes = false;
      },
      error: () => {
        this.employes = [];
        this.employesError = 'Impossible de charger la liste des employés.';
        this.isLoadingEmployes = false;
      }
    });
  }

  loadDemandes(): void {
    this.isLoadingDemandes = true;
    this.demandesError = '';

    this.demandeService.getDemandes(true).subscribe({
      next: (data) => {
        this.demandes = (data || []).map((item) => this.normalizeFromApi(item));
        this.isLoadingDemandes = false;
        this.currentPage = 1;
      },
      error: () => {
        this.demandes = [];
        this.demandesError = 'Impossible de charger les demandes de congé.';
        this.isLoadingDemandes = false;
      }
    });
  }

  get selectedEmploye(): EmployeOption | null {
    if (!this.demande.employe) {
      return null;
    }
    return this.demande.employe as unknown as EmployeOption;
  }

  employeNumero(employe: any): string {
    if (!employe) {
      return '-';
    }
    return `${employe.numero} `.trim();
  }

  employeLabel(employe: any): string {
    if (!employe) {
      return '-';
    }
    return `${employe.numero} - ${employe.nom} ${employe.prenom}`.trim();
  }

  // Navigation du workflow
  get currentStepMeta(): DemandeStep {
    return this.steps[this.currentStep];
  }

  get completionPercent(): number {
    return Math.round(((this.currentStep + 1) / this.steps.length) * 100);
  }

  isCurrentStep(stepKey: string): boolean {
    return this.steps[this.currentStep].key === stepKey;
  }

  isStepCompleted(index: number): boolean {
    return index < this.currentStep;
  }

  isStepAccessible(index: number): boolean {
    if (index === 0) {
      return true;
    }
    if (index === 1) {
      return this.isEmployeValid();
    }
    return this.isEmployeValid() && this.isDemandeValid();
  }

  goToStep(index: number): void {
    if (index < 0 || index >= this.steps.length || !this.isStepAccessible(index)) {
      return;
    }
    this.currentStep = index;
  }

  nextStep(): void {
    if (!this.isCurrentStepValid()) {
      return;
    }
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep += 1;
    }
  }

  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep -= 1;
    }
  }

  isCurrentStepValid(): boolean {
    switch (this.steps[this.currentStep].key) {
      case 'employe':
        return this.isEmployeValid();
      case 'demande':
        return this.isDemandeValid();
      case 'recapitulatif':
        return this.isEmployeValid() && this.isDemandeValid();
      default:
        return false;
    }
  }

  private isEmployeValid(): boolean {
    return this.selectedEmploye !== null;
  }

  private isDemandeValid(): boolean {
    return !!this.demande.dateDebut
      && !!this.demande.dateFin
      && this.demande.dateDebut <= this.demande.dateFin
      && !!this.demande.motif?.trim()
      && !!this.demande.status;
  }

  // Soumission
  async submit(): Promise<void> {
    if (!this.isCurrentStep('recapitulatif') || !this.isCurrentStepValid() || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.submitError = '';
    const payload = this.toApiPayload(this.demande);

    try {
      if (this.isEditing) {
        await firstValueFrom(this.demandeService.updateDemande(payload));
      } else {
        await firstValueFrom(this.demandeService.addDemande(payload));
      }
      this.toast.success(this.isEditing ? 'Demande de congé modifiée avec succès.' : 'Demande de congé soumise avec succès.');
      this.resetWorkflow();
      this.loadDemandes();
    } catch {
      this.submitError = 'Échec de la soumission de la demande. Vérifiez le backend puis réessayez.';
      this.toast.error(this.submitError);
    } finally {
      this.isSubmitting = false;
    }
  }

  resetWorkflow(): void {
    this.demande = new DemandeConge();
    this.currentStep = 0;
    this.isEditing = false;
    this.submitError = '';
  }

  cancelEdit(): void {
    this.resetWorkflow();
  }

  editDemande(item: DemandeConge): void {
    this.demande = this.normalizeFromApi({ ...item });
    this.isEditing = true;
    this.currentStep = 0;
    this.submitError = '';
  }

  supprimerDemande(item: DemandeConge): void {
    if (!window.confirm(`Supprimer la demande de congé de ${this.employeLabel(item.employe)} ?`)) {
      return;
    }

    this.demandeService.removeDemande(item).subscribe({
      next: () => {
        this.toast.success('Demande de congé supprimée avec succès.');
        if (this.isEditing && this.demande.id === item.id) {
          this.resetWorkflow();
        }
        this.loadDemandes();
      },
      error: () => {
        this.toast.error('Échec de la suppression de la demande. Vérifiez le backend puis réessayez.');
      }
    });
  }

   statusBadge(status: string): string {
     switch (status) {
       case LeaveStatus.APPROUVE:
         return 'badge-success';
       case LeaveStatus.REFUSE:
         return 'badge-danger';
       default:
         return 'badge-warning';
     }
   }

   normalizeStatus(status: string): string {
     // Convertir les underscores en espaces et en minuscules pour la comparaison
     const normalized = (status || '').replace(/_/g, ' ').trim();
     // Chercher la valeur correspondante dans l'enum
     for (const val of Object.values(LeaveStatus)) {
       if (val.toLowerCase() === normalized.toLowerCase()) {
         return val;
       }
     }
     // Par défaut, retourner le statut normalisé avec espaces
     return normalized;
   }

  compareEmployes(e1: EmployeOption | null, e2: EmployeOption | null): boolean {
    return e1 && e2 ? e1.id === e2.id : e1 === e2;
  }


   private normalizeFromApi(item: any): DemandeConge {
     return {
       id: item?.id ?? 0,
       employe: item?.employe ?? null,
       dateDebut: item?.dateDebut ?? '',
       dateFin: item?.dateFin ?? '',
       motif: item?.motif ?? '',
       status: (this.normalizeStatus(item?.status) || LeaveStatus.EN_ATTENTE) as LeaveStatus
     };
   }

  private toEmployeOption(dossier: WorkflowEmployeData): EmployeOption | null {
    const raw: any = dossier?.employer ?? {};
    if (raw.id == null || raw.id === '') {
      return null;
    }

    return {
      id: raw.id,
      numero: raw.numero ?? '',
      nom: raw.nom ?? '',
      prenom: raw.prenom ?? '',
      telephone: raw.telephone ?? '',
      email: raw.email ?? '',
      role: raw.role ? { id: raw.role.id, libelle: raw.role.libelle } : null,
      departement: raw.departement ? { id: raw.departement.id, libelle: raw.departement.libelle, description: raw.departement.description } : null
    };
  }

  private toApiPayload(item: DemandeConge): DemandeConge {
    return {
      id: item.id,
      employe: item.employe,
      dateDebut: item.dateDebut,
      dateFin: item.dateFin,
      motif: item.motif,
      status: item.status
    };
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.demandes.length / this.pageSize));
  }

  get paginatedDemandes(): DemandeConge[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.demandes.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page < 1) {
      this.currentPage = 1;
      return;
    }
    if (page > this.totalPages) {
      this.currentPage = this.totalPages;
      return;
    }
    this.currentPage = page;
  }

  trackById(index: number, item: DemandeConge): number {
    return (item?.id as number) ?? index;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }
}

