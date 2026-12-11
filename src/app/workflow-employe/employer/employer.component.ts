import { Component, Input, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DepartementData,
  EmployerData,
  EmployerStatus,
  EmployerTypeContrat,
  RoleData
} from '../workflow-employe.model';
import { RoleService } from '../../services/parametrage/role.service';
import { DepartementService } from '../../services/parametrage/departement.service';

@Component({
  selector: 'app-employer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employer.component.html',
  styleUrl: './employer.component.css'
})
export class EmployerComponent implements OnInit, OnChanges {
  private readonly roleService = inject(RoleService);
  private readonly departementService = inject(DepartementService);

  @Input({ required: true }) data!: EmployerData;
  readonly statusOptions = Object.values(EmployerStatus);
  readonly typeContratOptions = Object.values(EmployerTypeContrat);
  roles: RoleData[] = [];
  departements: DepartementData[] = [];

  ngOnInit(): void {
    this.loadRoles();
    this.loadDepartements();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    this.ensureNestedFields();
  }

  compareById = (a: { id: any } | null, b: { id: any } | null): boolean => {
    if (a == null && b == null) {
      return true;
    }
    if (a == null || b == null) {
      return false;
    }

    if (a.id != null && b.id != null) {
      return String(a.id) === String(b.id);
    }

    const aLabel = String((a as any).libelle ?? '').trim().toLowerCase();
    const bLabel = String((b as any).libelle ?? '').trim().toLowerCase();
    return !!aLabel && aLabel === bLabel;
  };

  private loadRoles(): void {
    this.roleService.getRoles().subscribe({
      next: (data) => {
        this.roles = (data || []) as RoleData[];
      },
      error: (error) => {
        this.roles = [];
        console.error('Erreur lors du chargement des roles :', error);
      }
    });
  }

  private loadDepartements(): void {
    this.departementService.getDepartements().subscribe({
      next: (data) => {
        this.departements = (data || []) as DepartementData[];
      },
      error: (error) => {
        this.departements = [];
        console.error('Erreur lors du chargement des departements :', error);
      }
    });
  }

  private ensureNestedFields(): void {
    if (!this.data) {
      return;
    }

    if (this.data.manager == null) {
      this.data.manager = false;
    }

    if (this.data.role === undefined) {
      this.data.role = null;
    }

    if (this.data.departement === undefined) {
      this.data.departement = null;
    }
  }
}

