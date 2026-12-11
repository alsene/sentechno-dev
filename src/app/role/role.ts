import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Router } from '@angular/router';
import { Role as RoleModel } from '../model/Role';
import { AuthService } from '../services/auth.service';
import { RoleService } from '../services/parametrage/role.service';

@Component({
  selector: 'app-role',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideDynamicIcon],
  templateUrl: './role.html',
  styleUrl: './role.css'
})
export class RoleComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly roleService = inject(RoleService);

  role: RoleModel = new RoleModel();
  roles: RoleModel[] = [];
  isEditing = false;
  editingIndex: number | null = null;
  pageSize = 10;
  currentPage = 1;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }

    this.chargerRoles();
  }

  chargerRoles(): void {
    this.roleService.getRoles().subscribe({
      next: (data) => {
        this.roles = data || [];
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des roles :', erreur);
      }
    });
  }

  enregistrerRole(): void {
    if (!this.role.libelle) {
      return;
    }

    if (this.isEditing && this.editingIndex !== null) {
      this.roleService.updateRole(this.role).subscribe({
        next: (reponse) => {
          this.roles[this.editingIndex!] = reponse;
          this.cancelEdit();
        },
        error: (erreur) => {
          console.error('Erreur lors de la modification du role :', erreur);
        }
      });
      return;
    }

    this.roleService.addRole(this.role).subscribe({
      next: (reponse) => {
        this.roles.push(reponse);
        this.currentPage = this.totalPages;
        this.resetForm();
      },
      error: (erreur) => {
        console.error('Erreur lors de l ajout du role :', erreur);
      }
    });
  }

  editRole(item: RoleModel): void {
    this.role = { ...item };
    this.isEditing = true;
    this.editingIndex = this.roles.findIndex((role) => role.id === item.id);
  }

  supprimerRole(item: RoleModel): void {
    this.roleService.removeRole(item).subscribe({
      next: () => {
        this.roles = this.roles.filter((role) => role.id !== item.id);
        if (this.isEditing && this.role.id === item.id) {
          this.cancelEdit();
        }
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
      },
      error: (erreur) => {
        console.error('Erreur lors de la suppression du role :', erreur);
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIndex = null;
    this.role = { ...this.roleService.cancelEditer(), id: null, libelle: '' };
  }

  private resetForm(): void {
    this.role = new RoleModel();
    this.role.libelle = '';
    this.isEditing = false;
    this.editingIndex = null;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.roles.length / this.pageSize));
  }

  get paginatedRoles(): RoleModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.roles.slice(start, start + this.pageSize);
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

  trackById(index: number, item: RoleModel): number {
    return (item?.id as number) ?? index;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }
}

