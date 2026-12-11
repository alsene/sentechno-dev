import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';
import { EmployeeService } from '../services/employee.service';
import { ToastService } from '../services/toast.service';
import { getInitials } from '../models/employee';
import { calculateNetPay, formatCurrency, PayrollAmounts } from '../core/payroll';
import { downloadCsv } from '../core/csv';

const salaryByEmployee: Record<string, PayrollAmounts> = {
  'aminata-diallo': { base: 4200, bonus: 350, deductions: 990 }, 'marc-tremblay': { base: 3900, bonus: 250, deductions: 900 },
  'fatou-ndiaye': { base: 2800, bonus: 0, deductions: 620 }, 'julien-roy': { base: 3400, bonus: 200, deductions: 780 },
  'sophie-gagnon': { base: 2700, bonus: 150, deductions: 610 }, 'ousmane-ba': { base: 2900, bonus: 600, deductions: 720 },
  'mariam-traore': { base: 2400, bonus: 100, deductions: 520 }, 'lucas-martin': { base: 3100, bonus: 0, deductions: 690 },
  'nora-benali': { base: 5200, bonus: 500, deductions: 1260 }, 'ibrahima-sy': { base: 3000, bonus: 100, deductions: 670 },
};
interface PayrollRow extends PayrollAmounts { id: string; name: string; role: string; department: string; net: number; }

@Component({
  standalone: true,
  selector: 'app-payroll',
  imports: [AppShellComponent, FormsModule, LucideDynamicIcon],
  templateUrl: './payroll.component.html'
 })
export class PayrollComponent {
  private readonly employeeService = inject(EmployeeService);
  private readonly toast = inject(ToastService);
  readonly employees = this.employeeService.employees;
  readonly getInitials = getInitials;
  readonly formatCurrency = formatCurrency;
  query = '';
  month = 'Novembre 2026';
  readyIds = ['fatou-ndiaye', 'nora-benali'];
  selected: PayrollRow | null = null;

  get rows(): PayrollRow[] { return this.employees().map((employee) => { const amounts = salaryByEmployee[employee.id] ?? { base: 2500, bonus: 0, deductions: 550 }; return { id: employee.id, name: employee.name, role: employee.role, department: employee.department, ...amounts, net: calculateNetPay(amounts) }; }); }
  get visibleRows(): PayrollRow[] { const query = this.query.toLowerCase(); return this.rows.filter((row) => `${row.name} ${row.role} ${row.department}`.toLowerCase().includes(query)); }
  get totals() { return this.rows.reduce((result, row) => ({ base: result.base + row.base, bonus: result.bonus + row.bonus, deductions: result.deductions + row.deductions, net: result.net + row.net }), { base: 0, bonus: 0, deductions: 0, net: 0 }); }
  get stats() { return [
    { label: 'Masse salariale brute', value: formatCurrency(this.totals.base + this.totals.bonus), detail: `${this.employees().length} bulletins · ${this.month}`, icon: 'wallet', featured: true },
    { label: 'Total des primes', value: formatCurrency(this.totals.bonus), detail: 'Primes exceptionnelles et variables', icon: 'banknote', featured: false },
    { label: 'Retenues estimées', value: formatCurrency(this.totals.deductions), detail: 'Cotisations et contributions', icon: 'file-text', featured: false },
    { label: 'Net total à payer', value: formatCurrency(this.totals.net), detail: `${this.readyIds.length} bulletins prêts`, icon: 'circle-check-big', featured: false },
  ]; }
  prepareAll(): void { this.readyIds = this.rows.map((row) => row.id); this.toast.success(`Les bulletins de ${this.month} sont prêts.`); }
  exportPayroll(): void {
    downloadCsv(`paie-${this.month.toLowerCase().replace(' ', '-')}.csv`, [
      ['Employé', 'Département', 'Salaire de base', 'Primes', 'Retenues', 'Net à payer', 'Statut'],
      ...this.visibleRows.map((row) => [row.name, row.department, String(row.base), String(row.bonus), String(row.deductions), String(row.net), this.readyIds.includes(row.id) ? 'Prêt' : 'À préparer']),
    ]);
    this.toast.success('Le récapitulatif de paie a été exporté.');
  }
}
