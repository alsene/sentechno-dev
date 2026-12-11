import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Etude } from '../../model/Etude';

@Injectable({
  providedIn: 'root'
})
export class EtudeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private etudesRequest$?: Observable<Etude[]>;
  private readonly etude: Etude = new Etude();

  private invalidateEtudesCache(): void {
    this.etudesRequest$ = undefined;
  }

  getEtudes(forceRefresh = false): Observable<Etude[]> {
    if (forceRefresh || !this.etudesRequest$) {
      this.etudesRequest$ = this.http
        .get<Etude[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherEtudes`)
        .pipe(
          map((result: Etude[]) => result),
          shareReplay(1)
        );
    }

    return this.etudesRequest$;
  }

  addEtude(etude: Etude): Observable<Etude> {
    return this.http
      .post<Etude>(`${this.apiUrl}/${this.apiUrlAdmin}/ajouterEtude`, etude)
      .pipe(tap(() => this.invalidateEtudesCache()));
  }

  updateEtude(etude: Etude): Observable<Etude> {
    return this.http
      .post<Etude>(`${this.apiUrl}/${this.apiUrlAdmin}/modifierEtude`, etude)
      .pipe(tap(() => this.invalidateEtudesCache()));
  }

  removeEtude(etude: Etude): Observable<Etude> {
    return this.http
      .post<Etude>(`${this.apiUrl}/${this.apiUrlAdmin}/supprimerEtude`, etude)
      .pipe(tap(() => this.invalidateEtudesCache()));
  }

  cancelEditer(): Etude {
    return this.etude;
  }
}

