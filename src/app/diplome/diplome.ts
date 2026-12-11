import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Router } from '@angular/router';
import { Diplome as DiplomeModel } from '../model/Diplome';
import { AuthService } from '../services/auth.service';
import { DiplomeService } from '../services/parametrage/diplome.service';

@Component({
  selector: 'app-diplome',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideDynamicIcon],
  templateUrl: './diplome.html',
  styleUrl: './diplome.css'
})
export class Diplome {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly diplomeService = inject(DiplomeService);

  diplome: DiplomeModel = new DiplomeModel();
  diplomes: DiplomeModel[] = [];
  isEditing = false;
  editingIndex: number | null = null;
  pageSize = 10;
  currentPage = 1;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }

    this.chargerDiplomes();
  }

  chargerDiplomes(): void {
    this.diplomeService.getDiplomes().subscribe({
      next: (data) => {
        this.diplomes = data || [];
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des diplomes :', erreur);
      }
    });
  }

  enregistrerDiplome(): void {
    if (!this.diplome.libelle) {
      return;
    }

    if (this.isEditing && this.editingIndex !== null) {
      this.diplomeService.updateDiplome(this.diplome).subscribe({
        next: (reponse) => {
          this.diplomes[this.editingIndex!] = reponse;
          this.cancelEdit();
        },
        error: (erreur) => {
          console.error('Erreur lors de la modification du diplome :', erreur);
        }
      });
      return;
    }

    this.diplomeService.addDiplome(this.diplome).subscribe({
      next: (reponse) => {
        this.diplomes.push(reponse);
        this.currentPage = this.totalPages;
        this.resetForm();
      },
      error: (erreur) => {
        console.error('Erreur lors de l ajout du diplome :', erreur);
      }
    });
  }

  editDiplome(item: DiplomeModel): void {
    this.diplome = { ...item };
    this.isEditing = true;
    this.editingIndex = this.diplomes.findIndex((diplome) => diplome.id === item.id);
  }

  supprimerDiplome(item: DiplomeModel): void {
    this.diplomeService.removeDiplome(item).subscribe({
      next: () => {
        this.diplomes = this.diplomes.filter((diplome) => diplome.id !== item.id);
        if (this.isEditing && this.diplome.id === item.id) {
          this.cancelEdit();
        }
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
      },
      error: (erreur) => {
        console.error('Erreur lors de la suppression du diplome :', erreur);
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIndex = null;
    this.diplome = { ...this.diplomeService.cancelEditer(), id: null, libelle: '' };
  }

  private resetForm(): void {
    this.diplome = new DiplomeModel();
    this.diplome.libelle = '';
    this.isEditing = false;
    this.editingIndex = null;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.diplomes.length / this.pageSize));
  }

  get paginatedDiplomes(): DiplomeModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.diplomes.slice(start, start + this.pageSize);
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

  trackById(index: number, item: DiplomeModel): number {
    return (item?.id as number) ?? index;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }

}
