import { Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../services/auth.service';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { ToastService } from '../services/toast.service';
import { EmployeeStatus} from '../models/employee';
import { WorkflowEmployeComponent } from '../workflow-employe/workflow-employe.component';
import { Employe as EmployeModel } from '../model/Employe';
import { Departement} from '../model/Departement';
import { Role} from '../model/Role';

@Component({
  standalone: true,
  selector: 'app-employee-profile',
  imports: [AppShellComponent, FormsModule, RouterLink, LucideDynamicIcon],
  templateUrl: './employee-profile.component.html'
})
export class EmployeeProfileComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly employeId = input.required<string>();
  private readonly employeeService = inject(EmployeeService);
  private readonly toast = inject(ToastService);

   employe = computed(() => this.getEmployeById(this.employeId()));;
   emp: EmployeModel = this.createEmptyEmploye();
   employes: EmployeModel[] = [];

   dialogOpen = false;
   editModel = {
     name: '',
     role: '',
     email: '',
     phone: '',
     location: '',
     department: '',
     status: 'Actif' as EmployeeStatus
   };

  currentPage = 1;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }
    this.chargerEmployes();
  }

  chargerEmployes(): void {
    this.employeeService.getEmployes().subscribe({
      next: (data) => {
        this.employes = (data || []).map((item) => this.normalizeFromApi(item));
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des employes :', erreur);
      }
    });
  }
  private resetForm(): void {
    this.emp = this.createEmptyEmploye();
  }

  private createEmptyEmploye(): EmployeModel {
    return {
      id: 0,
      numero: '',
      nom: '',
      prenom: '',
      email: '',
      dateNaissance: '',
      telephone: '',
      soldeConges: '',
      residant: false,
      etudiant: false,
      visiteur: false,
      travailleur: false,
      citoyen: false,
      passport: '',
      carteResident: '',
      permisTravaille: '',
      piece: '',
      cvData: null,
      diplome: null,
      etude: null,
      adresses: [],
      dateEmbauche: '',
      manager: false,
      status: 'Actif',
      typeContrat: 'CDI · Temps plein',
      role: null,
      departement: null
    };
  }

  private normalizeFromApi(item: any): EmployeModel {
    return {
      id: item?.id ?? 0,
      numero: item?.numero ?? '',
      nom: item?.nom ?? '',
      prenom: item?.prenom ?? '',
      email: item?.email ?? '',
      dateNaissance: item?.dateNaissance ?? '',
      telephone: item?.telephone ?? '',
      soldeConges: item?.soldeConges ?? '',
      residant: item?.residant ?? false,
      etudiant: item?.etudiant ?? false,
      visiteur: item?.visiteur ?? false,
      travailleur: item?.travailleur ?? false,
      citoyen: item?.citoyen ?? false,
      passport: item?.passport ?? '',
      carteResident: item?.carteResident ?? '',
      permisTravaille: item?.permisTravaille ?? '',
      piece: item?.piece ?? '',
      cvData: item?.cvData ?? null,
      diplome: item?.diplome ? { ...item.diplome } : null,
      etude: item?.etude ? { ...item.etude } : null,
      adresses: Array.isArray(item?.adresses) ? item.adresses.map((adresse: any) => ({ ...adresse })) : [],
      dateEmbauche: item?.dateEmbauche ?? '',
      manager: item?.manager ?? false,
      status: item?.status ?? '',
      typeContrat: item?.typeContrat ?? '',
      role: item?.role ? { ...item.role } : null,
      departement: item?.departement ? { ...item.departement } : null
    };
  }
  readonly events = [
    { title: 'Fiche employé mise à jour',
      text: 'Les coordonnées professionnelles ont été vérifiées.',
      date: '18 nov. 2026'
    },
    { title: 'Entretien annuel complété',
      text: 'Entretien annuel réalisé avec le responsable.',
      date: '4 nov. 2026'
    },
    { title: 'Document ajouté',
      text: 'Une nouvelle version du contrat est disponible.',
      date: '12 oct. 2026'
    },
  ];
  readonly documents = ['Contrat de travail', 'Dernier entretien annuel', 'Attestation employeur'];

  getInitialEmployes(prenom: string, nom: string): string {
    const name = (prenom + ' ' + nom).trim();
    return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  }

  getInitials(manager: string): string {
    return manager.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  }
  get departements(): string[] {
    return Array.from(new Set(this.employes.map((employe) => employe.departement?.libelle ?? '-'))).sort();
  }

  getEmployeById(id: any): EmployeModel | undefined {
    return this.employes.find((emp) => emp.id === id);
  }

   openEdit(): void {
     const employeId = this.employeId();
     const emp = this.getEmployeById(employeId);
     if (!emp) return;
     this.editModel = {
       name: emp.prenom + ' ' + emp.nom,
       role: emp.role?.libelle ?? '',
       email: emp.email,
       phone: emp.telephone,
       location: emp.adresses[0]?.ville ?? '',
       department: emp.departement?.libelle ?? '',
       status: emp.status as EmployeeStatus
     };
     this.dialogOpen = true;
   }
}
