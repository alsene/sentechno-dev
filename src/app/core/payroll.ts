export interface PayrollAmounts { base: number; bonus: number; deductions: number; }

export function calculateNetPay({ base, bonus, deductions }: PayrollAmounts): number {
  return base + bonus - deductions;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(value);
}
