import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Client } from '../../model/Client';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  private apiUrlProduction = environment.pathApiProduction;
  private clientsRequest$?: Observable<Client[]>;
  client: Client = new Client();

  constructor() {}

  private invalidateClientsCache(): void {
    this.clientsRequest$ = undefined;
  }

  getClients(forceRefresh = false): Observable<Client[]> {
    if (forceRefresh || !this.clientsRequest$) {
      this.clientsRequest$ = this.http
        .get<Client[]>(`${this.apiUrl}/${this.apiUrlProduction}/obtenirClients`)
        .pipe(
          map((result: Client[]) => result),
          shareReplay(1)
        );
    }

    return this.clientsRequest$;
  }

  addClient(client: Client): Observable<Client> {
    return this.http
      .post<Client>(`${this.apiUrl}/${this.apiUrlProduction}/ajouterClient`, client)
      .pipe(tap(() => this.invalidateClientsCache()));
  }

  updateClient(client: Client): Observable<Client> {
    return this.http
      .post<Client>(`${this.apiUrl}/${this.apiUrlProduction}/modifierClient`, client)
      .pipe(tap(() => this.invalidateClientsCache()));
  }

  removeClient(client: Client): Observable<Client> {
    return this.http
      .post<Client>(`${this.apiUrl}/${this.apiUrlProduction}/supprimerClient`, client)
      .pipe(tap(() => this.invalidateClientsCache()));
  }

  cancelEditer(): Client {
    return this.client;
  }
}

