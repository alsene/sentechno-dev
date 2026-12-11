import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { ToastService } from '../services/toast.service';
import { EmployeeStatus, getInitials } from '../models/employee';
import { downloadCsv } from '../core/csv';
import { WorkflowEmployeComponent } from '../workflow-employe/workflow-employe.component';

@Component({
  standalone: true,
  selector: 'app-employees',
  imports: [AppShellComponent, FormsModule, RouterLink, LucideDynamicIcon],
  templateUrl: './employees.component.html'
})
export class EmployeesComponent {
  private readonly employeeService = inject(EmployeeService);
  private readonly toast = inject(ToastService);
  readonly employees = this.employeeService.employees;
  readonly getInitials = getInitials;
  query = '';
  department = 'Tous';
  status = 'Tous';
  dialogOpen = false;
  newEmployee = this.emptyEmployee();

  private emptyEmployee() {
    return {
      name: '',
      role: '',
      email: '',
      department: 'Technologie',
      status: 'Actif' as EmployeeStatus,
      phone: '',
      location: '',
      contract: 'CDI · Temps plein'
    };
  }
  get departments(): string[] {
    return Array.from(new Set(this.employees().map((employee) => employee.department))).sort();
  }
  get filteredEmployees() {
    const query = this.query.toLowerCase();
    return this.employees().filter((employee) =>
      `${employee.name} ${employee.role} ${employee.email}`.toLowerCase().includes(query) &&
      (this.department === 'Tous' || employee.department === this.department) &&
      (this.status === 'Tous' || employee.status === this.status),
    );
  }
  get stats() {
    return [
      {
        label: 'Effectif total',
        value: this.employees().length,
        icon: 'users',
        detail: 'Tous contrats'
      },
      {
        label: 'Employés actifs',
        value: this.employees().filter((item) => item.status === 'Actif').length,
        icon: 'users',
        detail: 'Sur site actuellement'
      },
      {
        label: 'En congé',
        value: this.employees().filter((item) => item.status === 'En congé').length,
        icon: 'calendar-days', detail: 'Absences en cours'
      },
      {
        label: 'En télétravail',
        value: this.employees().filter((item) => item.status === 'Télétravail').length,
        icon: 'laptop',
        detail: 'Aujourd’hui'
      },
    ];
  }
  addEmployee(): void {
    const model = this.newEmployee;
    if (!model.name.trim() || !model.role.trim() || !model.email.trim()) return;
    this.employeeService.add({ ...model, name: model.name.trim(), role: model.role.trim(), email: model.email.trim(), phone: model.phone || 'Non renseigné', location: model.location || 'Non renseigné', startDate: '18 novembre 2026', manager: 'Alassane Sene', leaveBalance: 25 });
    this.toast.success(`${model.name} a été ajouté à la liste.`);
    this.dialogOpen = false;
    this.newEmployee = this.emptyEmployee();
    this.resetFilters();
  }
  resetFilters(): void { this.query = ''; this.department = 'Tous'; this.status = 'Tous'; }
  exportEmployees(): void {
    downloadCsv('employes-effectif.csv', [
      ['Nom', 'Poste', 'Département', 'Statut', 'E-mail', 'Ville'],
      ...this.filteredEmployees.map((employee) => [employee.name, employee.role, employee.department, employee.status, employee.email, employee.location]),
    ]);
    this.toast.success('La liste affichée a été exportée.');
  }
}
