import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Router } from '@angular/router';
import { AppShellComponent } from '../components/app-shell.component';
import { ToastService } from '../services/toast.service';
import { DepartementsEmployes as DepartementsEmployesModel } from '../model/DepartementsEmployes';
import { AuthService } from '../services/auth.service';
import { DepartementService } from '../services/parametrage/departement.service';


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

  private readonly toast = inject(ToastService);

  query = '';
  selected: string | null = null;
  dialogOpen = false;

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
    return this.departementsEmployes.map((dept) => {
      return {
        name: dept.libelle,
        members: dept.employes ?? [],
        manager: dept.responsable ?? 'À désigner',
        description: dept.description ?? 'Équipe et organisation du département.',
        remote: Number(dept.nbrEnConge) || 0
      };
    });
  }

  getInitialEmployes(prenom: string, nom: string): string {
    const name = (prenom + ' ' + nom).trim();
    return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  }

  getInitials(manager: string): string {
    return manager.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  }

  get visibleDepartments() {
    const query = this.query.toLowerCase();
    return this.departments.filter((dept) => `${dept.name} ${dept.manager}`.toLowerCase().includes(query));
  }
  get selectedDepartment() {
    return this.departments.find((dept) => dept.name === this.selected);
  }
  get stats() {
    return [
      {
        label: 'Départements',
        value: this.departementsEmployes.length,
        detail: 'Dans votre organisation',
        icon: 'building-2'
      },
      {
        label: 'Collaborateurs',
        value: this.departementsEmployes.reduce((sum, dept) => sum + (Number(dept.nbrEmployes) || 0), 0),
        detail: 'Répartis dans les équipes',
        icon: 'users'
      },
      {
        label: 'Plus grande équipe',
        value: this.departementsEmployes.reduce((current, dept) => Math.max(current, Number(dept.nbrEmployes) || 0), 0),
        detail: 'Nombre de collaborateurs', icon: 'user-round'
      },
      {
        label: 'En congé',
        value: this.departementsEmployes.reduce((sum, dept) => sum + (Number(dept.nbrEnConge) || 0), 0),
        detail: 'Aujourdhui',
        icon: 'laptop'
      },
    ];
  }
}
