import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Role } from '../../model/Role';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private rolesRequest$?: Observable<Role[]>;
  private readonly role: Role = new Role();

  private invalidateRolesCache(): void {
    this.rolesRequest$ = undefined;
  }

  getRoles(forceRefresh = false): Observable<Role[]> {
    if (forceRefresh || !this.rolesRequest$) {
      this.rolesRequest$ = this.http
        .get<Role[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherRoles`)
        .pipe(
          map((result: Role[]) => result),
          shareReplay(1)
        );
    }

    return this.rolesRequest$;
  }

  addRole(role: Role): Observable<Role> {
    return this.http
      .post<Role>(`${this.apiUrl}/${this.apiUrlAdmin}/ajouterRole`, role)
      .pipe(tap(() => this.invalidateRolesCache()));
  }

  updateRole(role: Role): Observable<Role> {
    return this.http
      .post<Role>(`${this.apiUrl}/${this.apiUrlAdmin}/modifierRole`, role)
      .pipe(tap(() => this.invalidateRolesCache()));
  }

  removeRole(role: Role): Observable<Role> {
    return this.http
      .post<Role>(`${this.apiUrl}/${this.apiUrlAdmin}/supprimerRole`, role)
      .pipe(tap(() => this.invalidateRolesCache()));
  }

  cancelEditer(): Role {
    return this.role;
  }
}

