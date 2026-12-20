import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Employe } from '../model/Employe';
import { Employee, initialEmployees } from '../models/employee';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  readonly employees = signal<Employee[]>(initialEmployees);

  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly apiUrlAdmin = environment.pathApiAdmin;
  private employesRequest$?: Observable<Employe[]>;
  private readonly employe: Employe = new Employe();

  private invalidateEmployesCache(): void {
    this.employesRequest$ = undefined;
  }

  getEmployes(forceRefresh = false): Observable<Employe[]> {
    if (forceRefresh || !this.employesRequest$) {
      this.employesRequest$ = this.http
        .get<Employe[]>(`${this.apiUrl}/${this.apiUrlAdmin}/afficherEmployes`)
        .pipe(
          map((result: Employe[]) => result),
          shareReplay(1)
        );
    }
    return this.employesRequest$;
  }

  add(employee: Omit<Employee, 'id'>): string {
    const slug = employee.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const id = `${slug}-${Date.now()}`;
    this.employees.update((current) => [{ ...employee, id }, ...current]);
    return id;
  }

  update(id: string, changes: Partial<Employee>): void {
    this.employees.update((current) => current.map((employee) => employee.id === id ? { ...employee, ...changes } : employee));
  }

  byId(id: string): Employee | undefined {
    return this.employees().find((employee) => employee.id === id);
  }
}
