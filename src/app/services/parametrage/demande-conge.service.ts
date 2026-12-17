import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { DemandeConge } from '../../models/DemandeConge';

@Injectable({
  providedIn: 'root'
})
export class DemandeCongeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private demandesRequest$?: Observable<DemandeConge[]>;

  private invalidateCache(): void {
    this.demandesRequest$ = undefined;
  }

  getDemandes(forceRefresh = false): Observable<DemandeConge[]> {
    if (forceRefresh || !this.demandesRequest$) {
      this.demandesRequest$ = this.http
        .get<DemandeConge[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherDemandesConge`)
        .pipe(
          map((result: DemandeConge[]) => result),
          shareReplay(1)
        );
    }

    return this.demandesRequest$;
  }

  addDemande(demande: DemandeConge): Observable<DemandeConge> {
    console.log('DemandeCongeService - addDemande called with:', demande);
    return this.http
      .post<DemandeConge>(`${this.apiUrl}/${this.apiUrlAdmin}/ajouterDemandeConge`, demande)
      .pipe(tap(() => this.invalidateCache()));
  }

  updateDemande(demande: DemandeConge): Observable<DemandeConge> {
    console.log('DemandeCongeService - updateDemande called with:', demande);
    return this.http
      .post<DemandeConge>(`${this.apiUrl}/${this.apiUrlAdmin}/modifierDemandeConge`, demande)
      .pipe(tap(() => this.invalidateCache()));
  }

  removeDemande(demande: DemandeConge): Observable<DemandeConge> {
    return this.http
      .post<DemandeConge>(`${this.apiUrl}/${this.apiUrlAdmin}/supprimerDemandeConge`, demande)
      .pipe(tap(() => this.invalidateCache()));
  }
}
