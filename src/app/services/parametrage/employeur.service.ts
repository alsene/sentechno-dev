import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Employeur } from '../../model/Employeur';

@Injectable({
  providedIn: 'root'
})
export class EmployeurService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private employeursRequest$?: Observable<Employeur[]>;
  private readonly employeur: Employeur = new Employeur();

  private invalidateEmployeursCache(): void {
    this.employeursRequest$ = undefined;
  }

  getEmployeurs(forceRefresh = false): Observable<Employeur[]> {
    if (forceRefresh || !this.employeursRequest$) {
      this.employeursRequest$ = this.http
        .get<Employeur[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherEmployeurs`)
        .pipe(
          map((result: Employeur[]) => result),
          shareReplay(1)
        );
    }

    return this.employeursRequest$;
  }

  addEmployeur(employeur: Employeur): Observable<Employeur> {
    return this.http
      .post<Employeur>(`${this.apiUrl}/${this.apiUrlAdmin}/ajouterEmployeur`, employeur)
      .pipe(tap(() => this.invalidateEmployeursCache()));
  }

  updateEmployeur(employeur: Employeur): Observable<Employeur> {
    return this.http
      .post<Employeur>(`${this.apiUrl}/${this.apiUrlAdmin}/modifierEmployeur`, employeur)
      .pipe(tap(() => this.invalidateEmployeursCache()));
  }

  removeEmployeur(employeur: Employeur): Observable<Employeur> {
    return this.http
      .post<Employeur>(`${this.apiUrl}/${this.apiUrlAdmin}/supprimerEmployeur`, employeur)
      .pipe(tap(() => this.invalidateEmployeursCache()));
  }

  cancelEditer(): Employeur {
    return this.employeur;
  }
}

