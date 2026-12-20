import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Departement } from '../../model/Departement';
import { DepartementsEmployes } from '../../model/DepartementsEmployes';

@Injectable({
  providedIn: 'root'
})
export class DepartementService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private departementsRequest$?: Observable<Departement[]>;
  private departementsEmployesRequest$?: Observable<DepartementsEmployes[]>;
  private readonly departement: Departement = new Departement();
  private readonly departementsEmployes: DepartementsEmployes = new DepartementsEmployes();

  private invalidateDepartementsCache(): void {
    this.departementsRequest$ = undefined;
  }
  private invalidateDepartementsEmployesCache(): void {
    this.departementsEmployesRequest$ = undefined;
  }
  getResponsableDepartements(forceRefresh = false): Observable<DepartementsEmployes[]> {
    if (forceRefresh || !this.departementsEmployesRequest$) {
      this.departementsEmployesRequest$ = this.http
        .get<DepartementsEmployes[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherResponsableDepartements`)
        .pipe(
          map((result: DepartementsEmployes[]) => result),
          shareReplay(1)
        );
    }
    return this.departementsEmployesRequest$;
  }
  getDepartements(forceRefresh = false): Observable<Departement[]> {
    if (forceRefresh || !this.departementsRequest$) {
      this.departementsRequest$ = this.http
        .get<Departement[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherDepartements`)
        .pipe(
          map((result: Departement[]) => result),
          shareReplay(1)
        );
    }
    return this.departementsRequest$;
  }
  addDepartement(departement: Departement): Observable<Departement> {
    return this.http
      .post<Departement>(`${this.apiUrl}/${this.apiUrlAdmin}/ajouterDepartement`, departement)
      .pipe(tap(() => this.invalidateDepartementsCache()));
  }

  updateDepartement(departement: Departement): Observable<Departement> {
    return this.http
      .post<Departement>(`${this.apiUrl}/${this.apiUrlAdmin}/modifierDepartement`, departement)
      .pipe(tap(() => this.invalidateDepartementsCache()));
  }

  removeDepartement(departement: Departement): Observable<Departement> {
    return this.http
      .post<Departement>(`${this.apiUrl}/${this.apiUrlAdmin}/supprimerDepartement`, departement)
      .pipe(tap(() => this.invalidateDepartementsCache()));
  }

  cancelEditer(): Departement {
    return this.departement;
  }
}

