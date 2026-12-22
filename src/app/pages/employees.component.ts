import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router} from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../services/auth.service';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { ToastService } from '../services/toast.service';
import { downloadCsv } from '../core/csv';
import { Employe as EmployeModel } from '../model/Employe';


@Component({
  standalone: true,
  selector: 'app-employees',
  imports: [AppShellComponent, FormsModule, RouterLink, LucideDynamicIcon],
  templateUrl: './employees.component.html'
})
export class EmployeesComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  private readonly toast = inject(ToastService);
  readonly employees = this.employeeService.employees;

  employe: EmployeModel = this.createEmptyEmploye();
  employes: EmployeModel[] = [];
  query = '';
  departement = 'Tous';
  status = 'Tous';
  dialogOpen = false;
  newEmployee = this.createEmptyEmploye();
  isEditing = false;
  editingIndex: number | null = null;
  pageSize = 10;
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
  getInitialEmployes(prenom: string, nom: string): string {
    const name = (prenom + ' ' + nom).trim();
    return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  }

  getInitials(manager: string): string {
    return manager.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  }

  private resetForm(): void {
    this.employe = this.createEmptyEmploye();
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

  get departements(): string[] {
    return Array.from(new Set(this.employes.map((employe) => employe.departement?.libelle ?? '-'))).sort();
  }

  get filteredEmployees() {
    const query = this.query.toLowerCase();
    return this.employes.filter((employe) =>
      `${employe.nom} ${employe.prenom} ${employe.role?.libelle ?? ''} ${employe.email}`.toLowerCase().includes(query) &&
      (this.departement === 'Tous' || employe.departement?.libelle === this.departement) &&
      (this.status === 'Tous' || employe.status === this.status),
    );
  }
  get stats() {
    return [
      {
        label: 'Effectif total',
        value: this.employes.length,
        icon: 'users',
        detail: 'Tous contrats'
      },
      {
        label: 'Employés actifs',
        value: this.employes.filter((item) => item.status === 'Actif').length,
        icon: 'users',
        detail: 'Sur site actuellement'
      },
      {
        label: 'En congé',
        value: this.employes.filter((item) => item.status === 'En congé').length,
        icon: 'calendar-days', detail: 'Absences en cours'
      },
      {
        label: 'En télétravail',
        value: this.employes.filter((item) => item.status === 'Télétravail').length,
        icon: 'laptop',
        detail: 'Aujourd’hui'
      },
    ];
  }

  resetFilters(): void {
    this.query = '';
    this.departement = 'Tous';
    this.status = 'Tous';
    this.currentPage = 1;
  }
  exportEmployees(): void {
    downloadCsv('employes-effectif.csv', [
      ['Nom', 'Prénom', 'Poste', 'Département', 'Statut', 'E-mail'],
      ...this.filteredEmployees.map((employe) => [
        employe.nom ?? '-',
        employe.prenom ?? '-',
        employe.role?.libelle ?? '-',
        employe.departement?.libelle ?? '-',
        employe.status ?? '-',
        employe.email ?? '-'
      ]),
    ]);
    this.toast.success('La liste affichée a été exportée.');
  }
}
