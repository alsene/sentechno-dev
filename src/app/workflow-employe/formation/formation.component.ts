import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormationData } from '../workflow-employe.model';
import { Etude } from '../../model/Etude';
import { Diplome } from '../../model/Diplome';
import { EtudeService } from '../../services/parametrage/etude.service';
import { DiplomeService } from '../../services/parametrage/diplome.service';

@Component({
  selector: 'app-formation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './formation.component.html',
  styleUrl: './formation.component.css'
})
export class FormationComponent implements OnInit {
  @Input({ required: true }) data!: FormationData;

  private readonly etudeService = inject(EtudeService);
  private readonly diplomeService = inject(DiplomeService);

  etudes: Etude[] = [];
  diplomes: Diplome[] = [];

  ngOnInit(): void {
    this.etudeService.getEtudes(true).subscribe({
      next: (data) => this.etudes = data || [],
      error: (error) => console.error('Erreur lors du chargement des etudes :', error)
    });

    this.diplomeService.getDiplomes(true).subscribe({
      next: (data) => this.diplomes = data || [],
      error: (error) => console.error('Erreur lors du chargement des diplomes :', error)
    });
  }

  onCvSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.data.cvFile = file;
    this.data.cv = file?.name ?? '';
  }

  removeCv(input: HTMLInputElement): void {
    this.data.cvFile = null;
    this.data.cv = '';
    input.value = '';
  }

  trackById(_index: number, item: Etude | Diplome): number | string {
    return item?.id ?? _index;
  }
}

