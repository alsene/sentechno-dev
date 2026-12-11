import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { AuthService } from '../services/auth.service';
import { getInitials } from '../models/employee';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [AppShellComponent, FormsModule, RouterLink, LucideDynamicIcon],
  templateUrl: './dashboard.component.html' })
export class DashboardComponent {
  private readonly employeeService = inject(EmployeeService);
  readonly auth = inject(AuthService);
  readonly employees = this.employeeService.employees;
  readonly getInitials = getInitials;
  query = '';

  get firstName(): string {
    return this.auth.account()?.name.split(' ')[0] || '…';
  }
  get visibleEmployees() {
    const query = this.query.toLowerCase();
    return this.employees().filter((employee) => `${employee.name} ${employee.role} ${employee.department}`.toLowerCase().includes(query));
  }
  get departments() {
    const counts = this.employees().reduce<Record<string, number>>((result, employee) => {
      result[employee.department] = (result[employee.department] ?? 0) + 1;
      return result;
    }, {});
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }
  get maxDepartmentCount(): number {
    return Math.max(...this.departments.map((department) => department.count), 1);
  }
  get stats() {
    const total = this.employees().length;
    const leave = this.employees().filter((employee) => employee.status === 'En congé').length;
    const active = total - leave;
    return [
      { icon: 'users', label: 'Employés actifs', value: String(active), delta: `${total} collaborateurs au total` },
      { icon: 'user-plus', label: 'Nouvelles recrues', value: '2', delta: 'Depuis septembre 2026' },
      { icon: 'calendar-days', label: 'En congé aujourd’hui', value: String(leave), delta: `${Math.round((leave / total) * 100)} % de l’effectif` },
      { icon: 'clock', label: 'Taux de présence', value: `${Math.round((active / total) * 100)} %`, delta: 'Sur l’effectif affiché' },
    ];
  }
}
