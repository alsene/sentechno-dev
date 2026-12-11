import { calculateLeaveDays } from './leave';

describe('calculateLeaveDays', () => {
  it('compte les dates de début et de fin dans la durée', () => {
    expect(calculateLeaveDays('2026-11-23', '2026-11-27')).toBe(5);
  });

  it('refuse une période dont la fin précède le début', () => {
    expect(calculateLeaveDays('2026-11-27', '2026-11-23')).toBeLessThan(1);
  });
});
