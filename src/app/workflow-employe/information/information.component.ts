import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InformationData } from '../workflow-employe.model';

@Component({
  selector: 'app-information',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './information.component.html',
  styleUrl: './information.component.css'
})
export class InformationComponent {
  @Input({ required: true }) data!: InformationData;

  get statusSelection(): keyof InformationData['status'] | null {
    if (this.data.status.residant) return 'residant';
    if (this.data.status.etudiant) return 'etudiant';
    if (this.data.status.visiteur) return 'visiteur';
    if (this.data.status.travailleur) return 'travailleur';
    if (this.data.status.citoyen) return 'citoyen';
    return null;
  }

  set statusSelection(value: keyof InformationData['status'] | null) {
    this.data.status.residant = value === 'residant';
    this.data.status.etudiant = value === 'etudiant';
    this.data.status.visiteur = value === 'visiteur';
    this.data.status.travailleur = value === 'travailleur';
    this.data.status.citoyen = value === 'citoyen';
  }

  get pieceSelection(): keyof InformationData['piece'] | null {
    if (this.data.piece.passport) return 'passport';
    if (this.data.piece.carteResident) return 'carteResident';
    if (this.data.piece.permisTravail) return 'permisTravail';
    return null;
  }

  set pieceSelection(value: keyof InformationData['piece'] | null) {
    this.data.piece.passport = value === 'passport';
    this.data.piece.carteResident = value === 'carteResident';
    this.data.piece.permisTravail = value === 'permisTravail';
  }
}

