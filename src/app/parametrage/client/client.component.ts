import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Client } from '../../model/Client';
import { ClientService } from '../../services/parametrage/client.service';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-client',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideDynamicIcon],
  templateUrl: './client.component.html',
  styleUrl: './client.component.css'
})
export class ClientComponent implements OnInit {
  auth = inject(AuthService);
  router = inject<any>(Router);

  client: Client = this.createEmptyClient();
  clients: Client[] = [];
  isEditing = false;
  editingIndex: number | null = null;
  pageSize = 10;
  currentPage = 1;

  constructor(private clientService: ClientService) {}

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.chargerClients();
  }

  chargerClients(): void {
    this.clientService.getClients().subscribe({
      next: (data) => {
        this.clients = (data || []).map((item) => this.normalizeFromApi(item));
        this.currentPage = 1;
      },
      error: (erreur) => {
        console.error('Erreur lors du chargement des clients :', erreur);
      }
    });
  }

  ajouterClient(): void {
    if (!this.client.nom) {
      return;
    }

    const payload = this.toApiPayload(this.client);

    if (this.isEditing && this.editingIndex !== null) {
      this.clientService.updateClient(payload).subscribe({
        next: (reponse) => {
          this.clients[this.editingIndex!] = this.normalizeFromApi(reponse);
          this.cancelEdit();
        },
        error: (erreur) => {
          console.error('Erreur lors de la modification du client :', erreur);
        }
      });
      return;
    }

    this.clientService.addClient(payload).subscribe({
      next: (reponse) => {
        this.clients.push(this.normalizeFromApi(reponse));
        this.currentPage = this.totalPages;
        this.resetForm();
      },
      error: (erreur) => {
        console.error('Erreur lors de l\'ajout du client :', erreur);
      }
    });
  }

  editClient(item: Client): void {
    this.client = this.normalizeFromApi({ ...item });
    this.isEditing = true;
    this.editingIndex = this.clients.findIndex((client) => client.id === item.id);
  }

  supprimerClient(id: number): void {
    const clientASupprimer = this.clients.find((item) => item.id === id);
    if (!clientASupprimer) {
      return;
    }

    this.clientService.removeClient(clientASupprimer).subscribe({
      next: () => {
        this.clients = this.clients.filter((item) => item.id !== id);
        if (this.isEditing && this.client.id === id) {
          this.cancelEdit();
        }
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
      },
      error: (erreur) => {
        console.error('Erreur lors de la suppression du client :', erreur);
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIndex = null;
    const resetItem = this.clientService.cancelEditer();
    this.client = this.normalizeFromApi({
      ...resetItem,
      id: 0,
      nom: '',
      email: '',
      telephone: '',
      numero: '',
      rue: '',
      ville: '',
      pays: '',
      codePostal: ''
    });
  }

  private resetForm(): void {
    this.client = this.createEmptyClient();
  }

  private createEmptyClient(): Client {
    return {
      id: 0,
      nom: '',
      email: '',
      telephone: '',
      numero: '',
      rue: '',
      ville: '',
      pays: '',
      codePostal: ''
    };
  }

  private normalizeFromApi(item: any): Client {
    return {
      id: item?.id ?? 0,
      nom: item?.nom ?? '',
      email: item?.email ?? '',
      telephone: item?.telephone ?? '',
      numero: item?.numero ?? '',
      rue: item?.rue ?? '',
      ville: item?.ville ?? '',
      pays: item?.pays ?? '',
      codePostal: item?.codePostal ?? ''
    };
  }

  private toApiPayload(item: Client): Client {
    return {
      id: item.id,
      nom: item.nom,
      email: item.email,
      telephone: item.telephone,
      numero: item.numero,
      rue: item.rue,
      ville: item.ville,
      pays: item.pays,
      codePostal: item.codePostal
    };
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.clients.length / this.pageSize));
  }

  get paginatedClients(): Client[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.clients.slice(start, start + this.pageSize);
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

  trackById(_index: number, item: Client): number | string {
    return item?.id ?? _index;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }

}
