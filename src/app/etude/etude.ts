import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Router } from '@angular/router';
import { Etude as EtudeModel } from '../model/Etude';
import { AuthService } from '../services/auth.service';
import { EtudeService } from '../services/parametrage/etude.service';

@Component({
  selector: 'app-etude',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideDynamicIcon],
  templateUrl: './etude.html',
  styleUrl: './etude.css'
})
export class Etude implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly etudeService = inject(EtudeService);

  etude: EtudeModel = new EtudeModel();
  etudes: EtudeModel[] = [];
  isEditing = false;
  editingIndex: number | null = null;
  pageSize = 10;
  currentPage = 1;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }

    this.chargerEtudes();
  }

  chargerEtudes(): void {
    this.etudeService.getEtudes().subscribe({
      next: (data) => {
        this.etudes = data || [];
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des etudes :', erreur);
      }
    });
  }

  enregistrerEtude(): void {
    if (!this.etude.libelle) {
      return;
    }

    if (this.isEditing && this.editingIndex !== null) {
      this.etudeService.updateEtude(this.etude).subscribe({
        next: (reponse) => {
          this.etudes[this.editingIndex!] = reponse;
          this.cancelEdit();
        },
        error: (erreur) => {
          console.error('Erreur lors de la modification de l etude :', erreur);
        }
      });
      return;
    }

    this.etudeService.addEtude(this.etude).subscribe({
      next: (reponse) => {
        this.etudes.push(reponse);
        this.currentPage = this.totalPages;
        this.resetForm();
      },
      error: (erreur) => {
        console.error('Erreur lors de l ajout de l etude :', erreur);
      }
    });
  }

  editEtude(item: EtudeModel): void {
    this.etude = { ...item };
    this.isEditing = true;
    this.editingIndex = this.etudes.findIndex((etude) => etude.id === item.id);
  }

  supprimerEtude(item: EtudeModel): void {
    this.etudeService.removeEtude(item).subscribe({
      next: () => {
        this.etudes = this.etudes.filter((etude) => etude.id !== item.id);
        if (this.isEditing && this.etude.id === item.id) {
          this.cancelEdit();
        }
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
      },
      error: (erreur) => {
        console.error('Erreur lors de la suppression de l etude :', erreur);
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIndex = null;
    this.etude = { ...this.etudeService.cancelEditer(), id: null, libelle: '' };
  }

  private resetForm(): void {
    this.etude = new EtudeModel();
    this.etude.libelle = '';
    this.isEditing = false;
    this.editingIndex = null;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.etudes.length / this.pageSize));
  }

  get paginatedEtudes(): EtudeModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.etudes.slice(start, start + this.pageSize);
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

  trackById(index: number, item: EtudeModel): number {
    return (item?.id as number) ?? index;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }
}
