import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { WorkflowEmployeData } from '../workflow-employe/workflow-employe.model';

// Payload sent to backend: same workflow data without the File object.
type WorkflowEmployePayload = Omit<WorkflowEmployeData, 'formation'> & {
  formation: Omit<WorkflowEmployeData['formation'], 'cvFile'>;
};
export interface Employe {
  id: any;
  nom: string;
  prenom: string;
  telephone?: string;
  email?: string;
  role?: string;
  departement?: string;
}
@Injectable({
  providedIn: 'root'
})
export class WorkflowEmployeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private dossiersRequest$?: Observable<WorkflowEmployeData[]>;
  private employesRequest$?: Observable<Employe[]>;

  // Adjust this endpoint if your backend uses another route name.
  private readonly submitEndpoint = `${this.apiUrl}/${this.apiUrlAdmin}/ajouterDossierEmploye`;
  private readonly listEndpoint = `${this.apiUrl}/${this.apiUrlAdmin}/afficherDossiersEmployes`;
  private readonly updateEndpoint = `${this.apiUrl}/${this.apiUrlAdmin}/modifierDossierEmploye`;
  private readonly deleteEndpoint = `${this.apiUrl}/${this.apiUrlAdmin}/supprimerDossierEmploye`;

  getDossiersEmployes(forceRefresh = false): Observable<WorkflowEmployeData[]> {
    if (forceRefresh || !this.dossiersRequest$) {
      this.dossiersRequest$ = this.http.get<WorkflowEmployeData[]>(this.listEndpoint).pipe(
        map((result) => Array.isArray(result) ? result : []),
        shareReplay(1)
      );
    }

    return this.dossiersRequest$;
  }


  submitWorkflow(data: WorkflowEmployeData): Observable<unknown> {
    const payload = this.toPayload(data);
    const cvFile = data.formation.cvFile ?? null;

    if (!cvFile) {
      return this.http.post(this.submitEndpoint, payload).pipe(
        tap(() => this.clearDossiersCache())
      );
    }

    const formData = new FormData();
    formData.append('workflow', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    formData.append('cvFile', cvFile, cvFile.name);

    return this.http.post(this.submitEndpoint, formData).pipe(
      tap(() => this.clearDossiersCache())
    );
  }

  updateWorkflow(data: WorkflowEmployeData): Observable<unknown> {
    const payload = this.toPayload(data);
    const cvFile = data.formation.cvFile ?? null;

    if (!cvFile) {
      return this.http.post(this.updateEndpoint, payload).pipe(
        tap(() => this.clearDossiersCache())
      );
    }

    const formData = new FormData();
    formData.append('workflow', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    formData.append('cvFile', cvFile, cvFile.name);

    return this.http.post(this.updateEndpoint, formData).pipe(
      tap(() => this.clearDossiersCache())
    );
  }

  removeWorkflow(data: WorkflowEmployeData): Observable<unknown> {
    const payload = this.toPayload(data);
    return this.http.post(this.deleteEndpoint, payload).pipe(
      tap(() => this.clearDossiersCache())
    );
  }

  clearDossiersCache(): void {
    this.dossiersRequest$ = undefined;
  }

  private toPayload(data: WorkflowEmployeData): WorkflowEmployePayload {
    const { cvFile: _cvFile, ...formation } = data.formation;
    return {
      ...data,
      formation
    };
  }
}

