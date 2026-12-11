import { Injectable, signal } from '@angular/core';
import { Employee, initialEmployees } from '../models/employee';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  readonly employees = signal<Employee[]>(initialEmployees);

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
