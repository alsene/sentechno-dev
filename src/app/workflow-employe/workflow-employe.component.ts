import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { firstValueFrom } from 'rxjs';
import {
  WorkflowEmployeData,
  EmployerData,
  EmployerStatus,
  EmployerTypeContrat,
  AdresseData,
  InformationData,
  FormationData,
  EmployeurData
} from './workflow-employe.model';
import { EmployerComponent } from './employer/employer.component';
import { AdresseComponent } from './adresse/adresse.component';
import { InformationComponent } from './information/information.component';
import { FormationComponent } from './formation/formation.component';
import { EmployeurComponent } from './employeur/employeur.component';
import { AppShellComponent } from '../components/app-shell.component';
import { ToastService } from '../services/toast.service';
import { WorkflowEmployeService } from '../services/workflow-employe.service';

interface WorkflowStep {
  key: string;
  label: string;
  hint: string;
}

@Component({
  selector: 'app-workflow-employe',
  standalone: true,
  imports: [
    CommonModule,
    LucideDynamicIcon,
    AppShellComponent,
    EmployerComponent,
    AdresseComponent,
    InformationComponent,
    FormationComponent,
    EmployeurComponent
  ],
  templateUrl: './workflow-employe.component.html',
  styleUrl: './workflow-employe.component.css'
})
export class WorkflowEmployeComponent implements OnInit {
  private readonly workflowEmployeService = inject(WorkflowEmployeService);
  private readonly toast = inject(ToastService);

  readonly breadcrumbItems = ['Identite', 'Adresse', 'Statut et piece', 'Formation', 'Employeur','Récaputilatif'];

  readonly steps: WorkflowStep[] = [
    { key: 'employer', label: 'Identite', hint: 'Renseigner les informations personnelles de base.' },
    { key: 'adresse', label: 'Adresse', hint: 'Completer les coordonnees de residence.' },
    { key: 'information', label: 'Statut et piece', hint: 'Selectionner les statuts et pieces administratives.' },
    { key: 'formation', label: 'Formation', hint: 'Ajouter le CV, les etudes et diplomes.' },
    { key: 'employeur', label: 'Employeur', hint: 'Renseigner les informations de l employeur actuel.' },
    { key: 'recaputilatif', label: 'Récaputilatif', hint: 'Verifier toutes les informations avant validation finale.' }
  ];

  currentStep = 0;
  submitted = false;
  isSubmitting = false;
  submitError = '';
  isLoadingDossiers = false;
  dossiersError = '';
  dossiersEmployes: WorkflowEmployeData[] = [];
  isEditingDossier = false;
  payload: WorkflowEmployeData = this.createInitialPayload();

  ngOnInit(): void {
    this.loadDossiersEmployes();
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

    async submit(): Promise<void> {
    const canSubmitFromCurrentStep = this.isEditingDossier || this.isCurrentStep('recaputilatif');
    if (!canSubmitFromCurrentStep || !this.isCurrentStepValid() || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.submitError = '';

    try {
      console.log('Submitting payload:', this.payload);
      const request$ = this.isEditingDossier
        ? this.workflowEmployeService.updateWorkflow(this.payload)
        : this.workflowEmployeService.submitWorkflow(this.payload);
      await firstValueFrom(request$);
      this.submitted = true;
      this.toast.success(this.isEditingDossier ? 'Dossier employe modifie avec succes.' : 'Dossier employe envoye avec succes.');
      this.isEditingDossier = false;
      this.loadDossiersEmployes(true);
      // Réinitialiser le formulaire après une soumission réussie
      this.reset();
    } catch {
      this.submitted = false;
      this.submitError = this.isEditingDossier
        ? 'Echec de la modification du dossier. Verifiez le backend puis reessayez.'
        : 'Echec de l envoi du dossier. Verifiez le backend puis reessayez.';
      this.toast.error(this.submitError);
    } finally {
      this.isSubmitting = false;
    }
    }

  reset(): void {
    this.payload = this.createInitialPayload();
    this.currentStep = 0;
    this.submitted = false;
    this.submitError = '';
    this.isEditingDossier = false;
  }

  editDossier(dossier: WorkflowEmployeData): void {
    const employerRaw = this.normalizeEmployerFromBackend(dossier);

    this.payload = {
      ...dossier,
      employer: {
        id: employerRaw.id,
        numero: employerRaw.numero,
        nom: employerRaw.nom,
        prenom: employerRaw.prenom,
        dateNaissance: employerRaw.dateNaissance,
        dateEmbauche: employerRaw.dateEmbauche,
        soldeConges: employerRaw.soldeConges,
        manager: employerRaw.manager,
        telephone: employerRaw.telephone,
        status: employerRaw.status,
        typeContrat: employerRaw.typeContrat,
        role: employerRaw.role,
        departement: employerRaw.departement
      },
      adresse: { ...dossier.adresse },
      information: {
        status: { ...dossier.information.status },
        piece: { ...dossier.information.piece }
      },
      formation: {
        ...dossier.formation,
        cvFile: null
      },
      employeur: { ...dossier.employeur }
    };

    this.currentStep = 0;
    this.submitted = false;
    this.submitError = '';
    this.isEditingDossier = true;
  }

      private normalizeEmployerFromBackend(dossier: WorkflowEmployeData): EmployerData {
        const employerRaw: any = dossier?.employer ?? {};
        const rootRaw: any = dossier ?? {};

        return {
          id: this.pickFirstValue(employerRaw.id, employerRaw.employeId, employerRaw.employeeId, rootRaw.id, null),
          numero: this.pickFirstText(employerRaw.numero, rootRaw.numero),
          nom: this.pickFirstText(employerRaw.nom, rootRaw.nom),
          prenom: this.pickFirstText(employerRaw.prenom, rootRaw.prenom),
          dateNaissance: this.toDateInputValue(
            this.pickFirstValue(employerRaw.dateNaissance, employerRaw.date_naissance, rootRaw.dateNaissance)
          ),
          dateEmbauche: this.toDateInputValue(
            this.pickFirstValue(
              employerRaw.dateEmbauche,
              employerRaw.date_embauche,
              employerRaw.dateDebut,
              employerRaw.startDate,
              rootRaw.dateEmbauche
            )
          ),
          manager: this.normalizeBoolean(
            this.pickFirstValue(
              employerRaw.manager,
              employerRaw.isManager,
              employerRaw.estManager,
              rootRaw.manager
            )
          ),
          telephone: this.pickFirstText(employerRaw.telephone, rootRaw.telephone),
          soldeConges: this.pickFirstText(employerRaw.soldeConges, rootRaw.soldeConges),
          status: this.normalizeEmployerStatus(
            this.pickFirstValue(employerRaw.status, employerRaw.statut, employerRaw.employeeStatus, rootRaw.status)
          ),
          typeContrat: this.normalizeEmployerTypeContrat(
            this.pickFirstValue(
              employerRaw.typeContrat,
              employerRaw.type_contrat,
              employerRaw.contractType,
              employerRaw.contract,
              employerRaw.contrat,
              rootRaw.typeContrat
            )
          ),
          role: this.normalizeLookupItem(this.pickFirstValue(employerRaw.role, employerRaw.profil, rootRaw.role)),
          departement: this.normalizeLookupItem(
            this.pickFirstValue(employerRaw.departement, employerRaw.department, rootRaw.departement)
          )
        };
      }

  private pickFirstValue(...values: any[]): any {
    return values.find((value) => value !== undefined && value !== null);
  }

  private pickFirstText(...values: any[]): string {
    for (const value of values) {
      if (value !== undefined && value !== null) {
        const text = String(value).trim();
        if (text) {
          return text;
        }
      }
    }
    return '';
  }

  private toDateInputValue(value: any): string {
    if (value == null || value === '') {
      return '';
    }

    const raw = String(value).trim();
    if (!raw) {
      return '';
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      return raw;
    }

    const slashMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashMatch) {
      const day = slashMatch[1].padStart(2, '0');
      const month = slashMatch[2].padStart(2, '0');
      const year = slashMatch[3];
      return `${year}-${month}-${day}`;
    }

    const date = new Date(raw);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }

    return '';
  }

  private normalizeLookupItem(value: any): { id: any; libelle: string } | null {
    if (value == null) {
      return null;
    }

    if (typeof value === 'object') {
      return {
        id: value.id ?? value.roleId ?? value.departementId ?? null,
        libelle: String(value.libelle ?? value.label ?? value.name ?? '').trim()
      };
    }

    const libelle = String(value).trim();
    return libelle ? { id: null, libelle } : null;
  }

  private normalizeEmployerStatus(value: any): EmployerStatus | '' {
    const normalized = this.normalizeLabel(value);
    if (!normalized) {
      return '';
    }

    if (normalized.includes('inactif')) {
      return EmployerStatus.INACTIF;
    }
    if (normalized.includes('teletravail')) {
      return EmployerStatus.TELETRAVAIL;
    }
    if (normalized.includes('remote')) {
      return EmployerStatus.TELETRAVAIL;
    }
    if (normalized.includes('conge')) {
      return EmployerStatus.EN_CONGE;
    }
    if (normalized.includes('leave')) {
      return EmployerStatus.EN_CONGE;
    }
    return EmployerStatus.ACTIF;
  }

  private normalizeEmployerTypeContrat(value: any): EmployerTypeContrat | '' {
    const normalized = this.normalizeLabel(value);
    if (!normalized) {
      return '';
    }

    if (normalized.includes('cdi') && normalized.includes('partiel')) {
      return EmployerTypeContrat.CDI_TEMPS_PARTIEL;
    }
    if (normalized.includes('cdi')) {
      return EmployerTypeContrat.CDI_TEMPS_PLEIN;
    }
    if (normalized.includes('cdd') && normalized.includes('partiel')) {
      return EmployerTypeContrat.CDD_TEMPS_PARTIEL;
    }
    if (normalized.includes('cdd')) {
      return EmployerTypeContrat.CDD_TEMPS_PLEIN;
    }
    if (normalized.includes('alternance')) {
      return EmployerTypeContrat.EN_ALTERNANCE;
    }
    if (normalized.includes('alternant')) {
      return EmployerTypeContrat.EN_ALTERNANCE;
    }
    if (normalized.includes('stage')) {
      return EmployerTypeContrat.STAGE;
    }
    return '';
  }

    private normalizeLabel(value: any): string {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    }

    private normalizeBoolean(value: any): boolean {
    if (typeof value === 'boolean') {
      return value;
    }

    const normalized = this.normalizeLabel(value);
    if (!normalized) {
      return false;
    }

    return ['1', 'true', 'oui', 'yes', 'on', 'manager', 'actif'].includes(normalized);
    }

  async removeDossier(dossier: WorkflowEmployeData): Promise<void> {
    const dossierLabel = `${dossier?.employer?.nom ?? ''} ${dossier?.employer?.prenom ?? ''}`.trim() || 'ce dossier';
    if (!window.confirm(`Supprimer ${dossierLabel} ?`)) {
      return;
    }

    try {
      await firstValueFrom(this.workflowEmployeService.removeWorkflow(dossier));
      this.toast.success('Dossier employe supprime avec succes.');
      this.loadDossiersEmployes(true);
    } catch {
      this.toast.error('Echec de la suppression du dossier. Verifiez le backend puis reessayez.');
    }
  }

  reloadDossiersEmployes(): void {
    this.loadDossiersEmployes(true);
  }

  isCurrentStep(stepKey: string): boolean {
    return this.steps[this.currentStep].key === stepKey;
  }

  goToStep(index: number): void {
    if (index < 0 || index >= this.steps.length || !this.isStepAccessible(index)) {
      return;
    }

    this.currentStep = index;
  }

  get currentStepMeta(): WorkflowStep {
    return this.steps[this.currentStep];
  }

  get completionPercent(): number {
    return Math.round(((this.currentStep + 1) / this.steps.length) * 100);
  }

  isStepCompleted(index: number): boolean {
    return index < this.currentStep;
  }

  isStepAccessible(index: number): boolean {
    if (index < this.steps.length - 1) {
      return true;
    }

    return this.areMainStepsValid();
  }

  isCurrentStepValid(): boolean {
    const stepKey = this.steps[this.currentStep].key;

    switch (stepKey) {
      case 'employer':
        return this.isEmployerValid(this.payload.employer);
      case 'adresse':
        return this.isAdresseValid(this.payload.adresse);
      case 'information':
        return this.isInformationValid(this.payload.information);
      case 'formation':
        return this.isFormationValid(this.payload.formation);
      case 'employeur':
        return this.isEmployeurValid(this.payload.employeur);
      case 'recaputilatif':
        return this.areMainStepsValid();
      default:
        return false;
    }
  }

  private areMainStepsValid(): boolean {
    return (
      this.isEmployerValid(this.payload.employer) &&
      this.isAdresseValid(this.payload.adresse) &&
      this.isInformationValid(this.payload.information) &&
      this.isFormationValid(this.payload.formation) &&
      this.isEmployeurValid(this.payload.employeur)
    );
  }

  private isEmployerValid(data: EmployerData): boolean {
    return !!data.nom
      && !!data.prenom
      && !!data.dateNaissance
      && !!data.telephone
      && !!data.dateEmbauche
      && !!data.status
      && !!data.typeContrat
      && !!data.role?.libelle
      && !!data.departement?.libelle;
  }

  private isAdresseValid(data: AdresseData): boolean {
    return !!data.numero && !!data.rue && !!data.ville && !!data.codePostale && !!data.pays && !!data.province;
  }

  private isInformationValid(data: InformationData): boolean {
    const hasStatus = Object.values(data.status).some((value) => value);
    const hasPiece = Object.values(data.piece).some((value) => value);
    return hasStatus && hasPiece;
  }

  private isFormationValid(data: FormationData): boolean {
    return !!data.cv && !!data.etude && !!data.diplome;
  }

  private isEmployeurValid(data: EmployeurData): boolean {
    return !!data.id && !!data.nom && !!data.telephone;
  }

  private createInitialPayload(): WorkflowEmployeData {
    return {
      employer: {
        id: null,
        numero: '',
        nom: '',
        prenom: '',
        dateNaissance: '',
        dateEmbauche: '',
        manager: false,
        telephone: '',
        soldeConges: '',
        status: '',
        typeContrat: '',
        role: {
          id: null,
          libelle: ''
        },
        departement: {
          id: null,
          libelle: ''
        }
      },
      adresse: {
        numero: '',
        rue: '',
        ville: '',
        codePostale: '',
        pays: '',
        province: ''
      },
      information: {
        status: {
          residant: false,
          etudiant: false,
          visiteur: false,
          travailleur: false,
          citoyen: false
        },
        piece: {
          passport: false,
          carteResident: false,
          permisTravail: false
        }
      },
      formation: {
        cv: '',
        cvFile: null,
        etude: null,
        diplome: null
      },
      employeur: {
        id: null,
        nom: '',
        email: '',
        telephone: '',
        numero: '',
        rue: '',
        ville: '',
        province: '',
        pays: '',
        codePostale: ''
      }
    };
  }

  private loadDossiersEmployes(forceRefresh = false): void {
    this.isLoadingDossiers = true;
    this.dossiersError = '';

    this.workflowEmployeService.getDossiersEmployes(forceRefresh).subscribe({
      next: (dossiers) => {
        this.dossiersEmployes = dossiers ?? [];
        this.isLoadingDossiers = false;
      },
      error: () => {
        this.dossiersEmployes = [];
        this.dossiersError = 'Impossible de charger la liste des dossiers employes.';
        this.isLoadingDossiers = false;
      }
    });
  }

  trackByDossier(index: number, dossier: WorkflowEmployeData): string | number {
    return dossier?.employer?.numero || dossier?.employer?.nom || index;
  }

  getDossierInitials(dossier: WorkflowEmployeData): string {
    const nom = `${dossier?.employer?.nom ?? ''} ${dossier?.employer?.prenom ?? ''}`.trim();
    if (!nom) {
      return '--';
    }

    return nom
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }
}
