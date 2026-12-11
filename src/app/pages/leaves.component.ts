import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { ToastService } from '../services/toast.service';
import { getInitials } from '../models/employee';
import { calculateLeaveDays, formatLeaveDate } from '../core/leave';

export type LeaveStatus = 'En attente' | 'Approuvé' | 'Refusé';
type LeaveFilter = 'Toutes' | LeaveStatus;
interface LeaveRequest {
  id: number;
  employeeId: string;
  type: string;
  start: string;
  end: string;
  days: number;
  status: LeaveStatus;
  requestedOn: string;
 }
const initialRequests: LeaveRequest[] = [
  { id: 1, employeeId: 'sophie-gagnon', type: 'Congés payés', start: '23 nov. 2026', end: '27 nov. 2026', days: 5, status: 'En attente', requestedOn: '16 nov. 2026' },
  { id: 2, employeeId: 'ousmane-ba', type: 'Congés payés', start: '21 déc. 2026', end: '31 déc. 2026', days: 9, status: 'En attente', requestedOn: '15 nov. 2026' },
  { id: 3, employeeId: 'fatou-ndiaye', type: 'Congés payés', start: '16 nov. 2026', end: '20 nov. 2026', days: 5, status: 'Approuvé', requestedOn: '2 nov. 2026' },
  { id: 4, employeeId: 'julien-roy', type: 'Télétravail exceptionnel', start: '19 nov. 2026', end: '20 nov. 2026', days: 2, status: 'En attente', requestedOn: '17 nov. 2026' },
  { id: 5, employeeId: 'mariam-traore', type: 'Congés payés', start: '14 déc. 2026', end: '18 déc. 2026', days: 5, status: 'Approuvé', requestedOn: '10 nov. 2026' },
  { id: 6, employeeId: 'lucas-martin', type: 'Congé sans solde', start: '30 nov. 2026', end: '30 nov. 2026', days: 1, status: 'Refusé', requestedOn: '12 nov. 2026' },
];

@Component({
  standalone: true,
  selector: 'app-leaves',
  imports: [AppShellComponent, FormsModule, RouterLink, LucideDynamicIcon],
  templateUrl: './leaves.component.html'
})
export class LeavesComponent {
  private readonly employeeService = inject(EmployeeService);
  private readonly toast = inject(ToastService);
  readonly employees = this.employeeService.employees;
  readonly getInitials = getInitials;
  readonly filters: LeaveFilter[] = ['Toutes', 'En attente', 'Approuvé', 'Refusé'];
  requests: LeaveRequest[] = [...initialRequests];
  filter: LeaveFilter = 'Toutes';
  dialogOpen = false;
  newRequest = { employeeId: '', type: 'Congés payés', start: '', end: '' };

  get visibleRequests() { return this.requests.filter((request) => this.filter === 'Toutes' || request.status === this.filter); }
  get stats() {
    const totalBalance = this.employees().reduce((total, employee) => total + employee.leaveBalance, 0);
    return [
      { label: 'Demandes en attente', value: this.requests.filter((request) => request.status === 'En attente').length, detail: 'À traiter par un responsable', icon: 'calendar-clock' },
      { label: 'Jours approuvés', value: this.requests.filter((request) => request.status === 'Approuvé').reduce((total, request) => total + request.days, 0), detail: 'Sur les demandes affichées', icon: 'calendar-check' },
      { label: 'Absents aujourd’hui', value: this.employees().filter((employee) => employee.status === 'En congé').length, detail: 'Congés en cours', icon: 'sun' },
      { label: 'Solde moyen', value: `${Math.round(totalBalance / this.employees().length)} j`, detail: 'Par collaborateur', icon: 'clock-3' },
    ];
  }
  employeeById(id: string) { return this.employees().find((employee) => employee.id === id); }
  updateStatus(id: number, status: LeaveStatus): void {
    const request = this.requests.find((item) => item.id === id);
    this.requests = this.requests.map((item) => item.id === id ? { ...item, status } : item);
    this.toast.success(`Demande de ${request ? this.employeeById(request.employeeId)?.name : 'l’employé'} ${status === 'Approuvé' ? 'approuvée' : 'refusée'}.`);
  }
  addRequest(): void {
    const employee = this.employeeById(this.newRequest.employeeId);
    const days = calculateLeaveDays(this.newRequest.start, this.newRequest.end);
    if (!employee || days < 1) { this.toast.error('Vérifiez l’employé et les dates de la demande.'); return; }
    this.requests.unshift({ id: Date.now(), employeeId: employee.id, type: this.newRequest.type, start: formatLeaveDate(this.newRequest.start), end: formatLeaveDate(this.newRequest.end), days, status: 'En attente', requestedOn: '18 nov. 2026' });
    this.filter = 'Toutes';
    this.dialogOpen = false;
    this.newRequest = { employeeId: '', type: 'Congés payés', start: '', end: '' };
    this.toast.success(`La demande de ${employee.name} a été créée.`);
  }
}
