import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Router } from '@angular/router';
import { Departement as DepartementModel } from '../model/Departement';
import { AuthService } from '../services/auth.service';
import { DepartementService } from '../services/parametrage/departement.service';

@Component({
  selector: 'app-departement',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideDynamicIcon],
  templateUrl: './departement.html',
  styleUrl: './departement.css'
})
export class DepartementComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly departementService = inject(DepartementService);

  departement: DepartementModel = new DepartementModel();
  departements: DepartementModel[] = [];
  isEditing = false;
  editingIndex: number | null = null;
  pageSize = 10;
  currentPage = 1;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }

    this.chargerDepartements();
  }

  chargerDepartements(): void {
    this.departementService.getDepartements().subscribe({
      next: (data) => {
        this.departements = data || [];
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des departements :', erreur);
      }
    });
  }

  enregistrerDepartement(): void {
    if (!this.departement.libelle) {
      return;
    }

    if (this.isEditing && this.editingIndex !== null) {
      this.departementService.updateDepartement(this.departement).subscribe({
        next: (reponse) => {
          this.departements[this.editingIndex!] = reponse;
          this.cancelEdit();
        },
        error: (erreur) => {
          console.error('Erreur lors de la modification du departement :', erreur);
        }
      });
      return;
    }

    this.departementService.addDepartement(this.departement).subscribe({
      next: (reponse) => {
        this.departements.push(reponse);
        this.currentPage = this.totalPages;
        this.resetForm();
      },
      error: (erreur) => {
        console.error('Erreur lors de l ajout du departement :', erreur);
      }
    });
  }

  editDepartement(item: DepartementModel): void {
    this.departement = { ...item };
    this.isEditing = true;
    this.editingIndex = this.departements.findIndex((departement) => departement.id === item.id);
  }

  supprimerDepartement(item: DepartementModel): void {
    this.departementService.removeDepartement(item).subscribe({
      next: () => {
        this.departements = this.departements.filter((departement) => departement.id !== item.id);
        if (this.isEditing && this.departement.id === item.id) {
          this.cancelEdit();
        }
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
      },
      error: (erreur) => {
        console.error('Erreur lors de la suppression du departement :', erreur);
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIndex = null;
    this.departement = { ...this.departementService.cancelEditer(), id: null, libelle: '' };
  }

  private resetForm(): void {
    this.departement = new DepartementModel();
    this.departement.libelle = '';
    this.isEditing = false;
    this.editingIndex = null;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.departements.length / this.pageSize));
  }

  get paginatedDepartements(): DepartementModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.departements.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page < 1) {
      this.currentPage = 1;
      return;
    }
    if (page > this.totalPages) {
      this.currentPage = this.totalPages;
      return;
    }
    this.currentPage = page;
  }

  trackById(index: number, item: DepartementModel): number {
    return (item?.id as number) ?? index;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }
}

