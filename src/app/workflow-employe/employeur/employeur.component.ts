import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeurData } from '../workflow-employe.model';
import { Employeur } from '../../model/Employeur';
import { EmployeurService } from '../../services/parametrage/employeur.service';

@Component({
  selector: 'app-employeur',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employeur.component.html',
  styleUrl: './employeur.component.css'
})
export class EmployeurComponent implements OnInit {
  @Input({ required: true }) data!: EmployeurData;

  private readonly employeurService = inject(EmployeurService);
  employeurs: Employeur[] = [];
  isLoading = false;
  loadError = '';

  ngOnInit(): void {
    this.loadEmployeurs();
  }

  loadEmployeurs(): void {
    this.isLoading = true;
    this.loadError = '';

    this.employeurService.getEmployeurs(true).subscribe({
      next: (data) => {
        this.employeurs = data || [];
        this.isLoading = false;

        if (this.data.id != null) {
          this.onEmployeurSelectedById(this.data.id);
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.loadError = 'Impossible de charger la liste des employeurs.';
        console.error('Erreur lors du chargement des employeurs :', error);
      }
    });
  }

  onEmployeurSelected(employeur: Employeur): void {
    this.data.id = employeur.id;
    this.data.nom = employeur.nom ?? '';
    this.data.email = employeur.email ?? '';
    this.data.telephone = employeur.telephone ?? '';
    this.data.numero = employeur.numero ?? '';
    this.data.rue = employeur.rue ?? '';
    this.data.ville = employeur.ville ?? '';
    this.data.province = employeur.province ?? '';
    this.data.pays = employeur.pays ?? '';
    this.data.codePostale = employeur.codePostale ?? '';
  }

  onEmployeurSelectedById(id: any): void {
    if (id == null || id === '') {
      this.clearSelection();
      return;
    }

    const employeur = this.employeurs.find((item) => String(item.id) === String(id));
    if (employeur) {
      this.onEmployeurSelected(employeur);
    }
  }

  clearSelection(): void {
    this.data.id = null;
    this.data.nom = '';
    this.data.email = '';
    this.data.telephone = '';
    this.data.numero = '';
    this.data.rue = '';
    this.data.ville = '';
    this.data.province = '';
    this.data.pays = '';
    this.data.codePostale = '';
  }

  trackById(_index: number, item: Employeur): number | string {
    return item?.id ?? _index;
  }
}
