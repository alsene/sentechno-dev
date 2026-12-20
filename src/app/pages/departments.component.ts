import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Router } from '@angular/router';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { ToastService } from '../services/toast.service';
import { getInitials } from '../models/employee';
import { DepartementsEmployes as DepartementsEmployesModel } from '../model/DepartementsEmployes';
import { AuthService } from '../services/auth.service';
import { DepartementService } from '../services/parametrage/departement.service';

interface ExtraDepartment {
  name: string;
  manager: string;
  description: string;
}
const departmentDetails: Record<string, { manager: string; description: string }> = {
  Technologie: {
    manager: 'Aminata Diallo',
    description: 'Développement produit, design et infrastructure technique.'
    },
  Finance: {
    manager: 'Nora Benali',
    description: 'Comptabilité, analyse financière et contrôle de gestion.'
    },
  'Ressources humaines': {
    manager: 'Marc Tremblay',
    description: 'Talents, administration du personnel et développement RH.'
    },
  Marketing: {
    manager: 'Sophie Gagnon',
    description: 'Communication, marque et acquisition.'
  },
  Ventes: {
    manager: 'Ousmane Ba',
    description: 'Relations commerciales et développement du chiffre d’affaires.'
  },
  Support: {
    manager: 'Mariam Traoré',
    description: 'Accompagnement et satisfaction des clients.'
  },
  Opérations: {
    manager: 'Nora Benali',
    description: 'Coordination des activités et amélioration des processus.'
  },
};

@Component({
  standalone: true,
  selector: 'app-departments',
  imports: [AppShellComponent, FormsModule, LucideDynamicIcon],
  templateUrl: './departments.component.html' })
export class DepartmentsComponent  implements OnInit{
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    private readonly departementService = inject(DepartementService);

    departementEmploye: DepartementsEmployesModel = new DepartementsEmployesModel();
    departementsEmployes: DepartementsEmployesModel[] = [];
    isEditing = false;
    editingIndex: number | null = null;
    pageSize = 10;
    currentPage = 1;

  private readonly employeeService = inject(EmployeeService);
  private readonly toast = inject(ToastService);
  readonly employees = this.employeeService.employees;
  readonly getInitials = getInitials;
  query = '';
  extraDepartments: ExtraDepartment[] = [];
  selected: string | null = null;
  dialogOpen = false;
  newDepartment = {
    name: '',
    manager: '',
    description: ''
  };
  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }
    this.chargerDepartements();
  }

  chargerDepartements(): void {
    this.departementService.getResponsableDepartements().subscribe({
      next: (data) => {
        this.departementsEmployes = data || [];
        console.log('chargement des departements employes avec succès !', this.departementsEmployes);
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des departements employes :', erreur);
      }
    });
  }

  get departments() {
    const names = Array.from(new Set([...this.employees().map((employee) => employee.department), ...this.extraDepartments.map((department) => department.name)])).sort();
    return names.map((name) => {
      const members = this.employees().filter((employee) => employee.department === name);
      const extra = this.extraDepartments.find((department) => department.name === name);
      const details = departmentDetails[name] ?? extra ?? { manager: 'À désigner', description: 'Équipe et organisation du département.' };
      return { name, members, ...details, remote: members.filter((member) => member.status === 'Télétravail').length };
    });
  }
  get visibleDepartments() { const query = this.query.toLowerCase(); return this.departments.filter((department) => `${department.name} ${department.manager}`.toLowerCase().includes(query)); }
  get selectedDepartment() { return this.departments.find((department) => department.name === this.selected); }
  get stats() {
    return [
      { label: 'Départements', value: this.departments.length, detail: 'Dans votre organisation', icon: 'building-2' },
      { label: 'Collaborateurs', value: this.employees().length, detail: 'Répartis dans les équipes', icon: 'users' },
      { label: 'Plus grande équipe', value: this.departments.reduce((current, department) => Math.max(current, department.members.length), 0), detail: 'Nombre de collaborateurs', icon: 'user-round' },
      { label: 'En télétravail', value: this.employees().filter((employee) => employee.status === 'Télétravail').length, detail: 'Aujourd’hui', icon: 'laptop' },
    ];
  }
  addDepartment(): void {
    const name = this.newDepartment.name.trim();
    if (!name) return;
    if (this.departments.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      this.toast.error('Ce département existe déjà.');
      return;
    }
    this.extraDepartments.push({ name, manager: this.newDepartment.manager || 'À désigner', description: this.newDepartment.description || 'Nouveau département de votre organisation.' });
    this.dialogOpen = false;
    this.newDepartment = { name: '', manager: '', description: '' };
    this.query = '';
    this.toast.success(`Le département ${name} a été créé.`);
  }
}
