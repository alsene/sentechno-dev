import { calculateNetPay } from './payroll';

describe('calculateNetPay', () => {
  it('calcule le net à payer à partir de la base, des primes et des retenues', () => {
    expect(calculateNetPay({ base: 4200, bonus: 350, deductions: 990 })).toBe(3560);
  });
});
