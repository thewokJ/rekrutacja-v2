import { describe, expect, it } from 'vitest';
import { BASE_AMOUNT_2026, DEFAULT_SALARY_FORM } from '../data/salaryTables';
import {
  calculatePoliceSalary,
  calculateSgSalary,
  getSeniorityPercent,
  roundTo10Pln,
  roundUpTo10Groszy,
} from './salaryCalculator';

describe('salaryCalculator', () => {
  it('rounds base salary to nearest 10 PLN and rank allowance up to 10 groszy', () => {
    expect(roundTo10Pln(BASE_AMOUNT_2026 * 1.916)).toBe(4330);
    expect(roundUpTo10Groszy(BASE_AMOUNT_2026 * 0.96)).toBe(2168.7);
    expect(roundUpTo10Groszy(BASE_AMOUNT_2026 * 0.764)).toBe(1725.9);
  });

  it('computes uniformed seniority percent accurately', () => {
    expect(getSeniorityPercent(0)).toBe(0);
    expect(getSeniorityPercent(1)).toBe(0);
    expect(getSeniorityPercent(2)).toBe(2);
    expect(getSeniorityPercent(10)).toBe(10);
    expect(getSeniorityPercent(20)).toBe(20);
    expect(getSeniorityPercent(40)).toBe(35);
  });

  it('matches official POSG 2026 starting salary range closely for under-26', () => {
    const res = calculateSgSalary(DEFAULT_SALARY_FORM);
    expect(res.pitTax).toBe(0);
    expect(res.grossMonthly).toBeCloseTo(6533.9, 0);
    expect(res.netMonthly).toBeCloseTo(5945.85, 0);
    expect(res.annualNetWith13th).toBeGreaterThan(res.netMonthly * 12);
  });

  it('applies higher net pay under 26 vs over 26', () => {
    const young = calculatePoliceSalary({ ...DEFAULT_SALARY_FORM, under26: true });
    const older = calculatePoliceSalary({ ...DEFAULT_SALARY_FORM, under26: false });
    expect(young.pitTax).toBe(0);
    expect(older.pitTax).toBeGreaterThan(0);
    expect(young.netMonthly).toBeGreaterThan(older.netMonthly);
  });

  it('adds housing allowance separately without taxing it in health/PIT', () => {
    const withoutHousing = calculateSgSalary({ ...DEFAULT_SALARY_FORM, housingAllowance: 0 });
    const withHousing = calculateSgSalary({ ...DEFAULT_SALARY_FORM, housingAllowance: 1200 });
    expect(withHousing.grossMonthly).toBe(withoutHousing.grossMonthly);
    expect(withHousing.netMonthly).toBe(withoutHousing.netMonthly);
    expect(withHousing.totalMonthlyTakeHome).toBeCloseTo(withoutHousing.netMonthly + 1200, 2);
  });
});
