import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Diplome } from '../../model/Diplome';

@Injectable({
  providedIn: 'root'
})
export class DiplomeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private diplomesRequest$?: Observable<Diplome[]>;
  private readonly diplome: Diplome = new Diplome();

  private invalidateDiplomesCache(): void {
    this.diplomesRequest$ = undefined;
  }

  getDiplomes(forceRefresh = false): Observable<Diplome[]> {
    if (forceRefresh || !this.diplomesRequest$) {
      this.diplomesRequest$ = this.http
        .get<Diplome[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherDiplomes`)
        .pipe(
          map((result: Diplome[]) => result),
          shareReplay(1)
        );
    }

    return this.diplomesRequest$;
  }

  addDiplome(diplome: Diplome): Observable<Diplome> {
    return this.http
      .post<Diplome>(`${this.apiUrl}/${this.apiUrlAdmin}/ajouterDiplome`, diplome)
      .pipe(tap(() => this.invalidateDiplomesCache()));
  }

  updateDiplome(diplome: Diplome): Observable<Diplome> {
    return this.http
      .post<Diplome>(`${this.apiUrl}/${this.apiUrlAdmin}/modifierDiplome`, diplome)
      .pipe(tap(() => this.invalidateDiplomesCache()));
  }

  removeDiplome(diplome: Diplome): Observable<Diplome> {
    return this.http
      .post<Diplome>(`${this.apiUrl}/${this.apiUrlAdmin}/supprimerDiplome`, diplome)
      .pipe(tap(() => this.invalidateDiplomesCache()));
  }

  cancelEditer(): Diplome {
    return this.diplome;
  }
}

