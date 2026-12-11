import { Component, computed, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { ToastService } from '../services/toast.service';
import { EmployeeStatus, getInitials } from '../models/employee';

@Component({
  standalone: true,
  selector: 'app-employee-profile',
  imports: [AppShellComponent, FormsModule, RouterLink, LucideDynamicIcon],
  templateUrl: './employee-profile.component.html'
  })
export class EmployeeProfileComponent {
  readonly employeeId = input.required<string>();
  private readonly employeeService = inject(EmployeeService);
  private readonly toast = inject(ToastService);
  readonly employees = this.employeeService.employees;
  readonly employee = computed(() => this.employeeService.byId(this.employeeId()));
  readonly getInitials = getInitials;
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
  get departments(): string[] {
    return Array.from(new Set(this.employees().map((item) => item.department))).sort();
  }
  openEdit(): void {
    const employee = this.employee();
    if (!employee) return;
    this.editModel = {
      name: employee.name,
      role: employee.role,
      email: employee.email,
      phone: employee.phone,
      location: employee.location,
      department: employee.department,
      status: employee.status
    };
    this.dialogOpen = true;
  }
  save(): void {
    const employee = this.employee();
    if (!employee) return;
    this.employeeService.update(employee.id, this.editModel);
    this.dialogOpen = false;
    this.toast.success('La fiche employé a été mise à jour.');
  }
}
