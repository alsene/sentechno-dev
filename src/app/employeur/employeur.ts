import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Employeur as EmployeurModel } from '../model/Employeur';
import { AuthService } from '../services/auth.service';
import { EmployeurService } from '../services/parametrage/employeur.service';
import { AppShellComponent } from '../components/app-shell.component';

@Component({
  selector: 'app-employeur-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideDynamicIcon, AppShellComponent],
  templateUrl: './employeur.html',
  styleUrl: './employeur.css'
})
export class Employeur implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly employeurService = inject(EmployeurService);

  employeur: EmployeurModel = this.createEmptyEmployeur();
  employeurs: EmployeurModel[] = [];
  isEditing = false;
  editingIndex: number | null = null;
  pageSize = 10;
  currentPage = 1;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }

    this.chargerEmployeurs();
  }

  chargerEmployeurs(): void {
    this.employeurService.getEmployeurs().subscribe({
      next: (data) => {
        this.employeurs = (data || []).map((item) => this.normalizeFromApi(item));
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des employeurs :', erreur);
      }
    });
  }

  enregistrerEmployeur(): void {
    if (!this.employeur.nom) {
      return;
    }

    const payload = this.toApiPayload(this.employeur);
    if (this.isEditing && this.editingIndex !== null) {
      this.employeurService.updateEmployeur(payload).subscribe({
        next: (reponse) => {
          this.employeurs[this.editingIndex!] = this.normalizeFromApi(reponse);
          this.cancelEdit();
        },
        error: (erreur) => {
          console.error('Erreur lors de la modification de l employeur :', erreur);
        }
      });
      return;
    }

    this.employeurService.addEmployeur(payload).subscribe({
      next: (reponse) => {
        this.employeurs.push(this.normalizeFromApi(reponse));
        this.currentPage = this.totalPages;
        this.resetForm();
      },
      error: (erreur) => {
        console.error('Erreur lors de l ajout de l employeur :', erreur);
      }
    });
  }

  editEmployeur(item: EmployeurModel): void {
    this.employeur = this.normalizeFromApi({ ...item });
    this.isEditing = true;
    this.editingIndex = this.employeurs.findIndex((employeur) => employeur.id === item.id);
  }

  supprimerEmployeur(id: number): void {
    const employeurASupprimer = this.employeurs.find((item) => item.id === id);
    if (!employeurASupprimer) {
      return;
    }

    this.employeurService.removeEmployeur(employeurASupprimer).subscribe({
      next: () => {
        this.employeurs = this.employeurs.filter((item) => item.id !== id);
        if (this.isEditing && this.employeur.id === id) {
          this.cancelEdit();
        }
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
      },
      error: (erreur) => {
        console.error('Erreur lors de la suppression de l employeur :', erreur);
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIndex = null;
    const resetEmployeur = this.employeurService.cancelEditer();
    this.employeur = this.normalizeFromApi({
      ...resetEmployeur,
      id: 0,
      nom: '',
      email: '',
      telephone: '',
      numero: '',
      rue: '',
      ville: '',
      province: '',
      pays: '',
      codePostale: ''
    });
  }

  private resetForm(): void {
    this.employeur = this.createEmptyEmployeur();
  }

  private createEmptyEmployeur(): EmployeurModel {
    return {
      id: 0,
      nom: '',
      email: '',
      telephone: '',
      numero: '',
      rue: '',
      ville: '',
      province: '',
      pays: '',
      codePostale: ''
    };
  }

  private normalizeFromApi(item: any): EmployeurModel {
    return {
      id: item?.id ?? 0,
      nom: item?.nom ?? '',
      email: item?.email ?? '',
      telephone: item?.telephone ?? '',
      numero: item?.numero ?? '',
      rue: item?.rue ?? '',
      ville: item?.ville ?? '',
      province: item?.province ?? '',
      pays: item?.pays ?? '',
      codePostale: item?.codePostale ?? ''
    };
  }

  private toApiPayload(item: EmployeurModel): EmployeurModel {
    return {
      id: item.id,
      nom: item.nom,
      email: item.email,
      telephone: item.telephone,
      numero: item.numero,
      rue: item.rue,
      ville: item.ville,
      province: item.province,
      pays: item.pays,
      codePostale: item.codePostale
    };
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.employeurs.length / this.pageSize));
  }

  get paginatedEmployeurs(): EmployeurModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.employeurs.slice(start, start + this.pageSize);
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

  trackById(index: number, item: EmployeurModel): number {
    return (item?.id as number) ?? index;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }
}
