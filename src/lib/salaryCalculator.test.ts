import { counties } from '../data/housing';
import type { Benefits, Force } from '../data/salaryTables';
import { describe, expect, it } from 'vitest';
import { BASE_AMOUNT_2026, DEFAULT_SALARY_FORM } from '../data/salaryTables';
import {
  annualTax,
  calculate,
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
    const young = calculatePoliceSalary({
      ...DEFAULT_SALARY_FORM,
      under26: true,
    });
    const older = calculatePoliceSalary({
      ...DEFAULT_SALARY_FORM,
      under26: false,
    });
    expect(young.pitTax).toBe(0);
    expect(older.pitTax).toBeGreaterThan(0);
    expect(young.netMonthly).toBeGreaterThan(older.netMonthly);
  });

  it('adds housing allowance separately without taxing it in health/PIT', () => {
    const withoutHousing = calculateSgSalary({
      ...DEFAULT_SALARY_FORM,
      housingAllowance: 0,
      benefits: { sg: { enabled: { home: false } } },
    });
    const withHousing = calculateSgSalary({
      ...DEFAULT_SALARY_FORM,
      housingAllowance: 1200,
    });
    expect(withHousing.grossMonthly).toBe(withoutHousing.grossMonthly);
    expect(withHousing.netMonthly).toBe(withoutHousing.netMonthly);
    expect(withHousing.totalMonthlyTakeHome).toBeCloseTo(
      withoutHousing.netMonthly + 1200,
      2,
    );
  });
});

const run = (key: Force, b: Benefits) =>
  calculate({ ...DEFAULT_SALARY_FORM, benefits: { [key]: b } }, key);
const value = (key: Force, b: Benefits, id: string) =>
  run(key, b).items.find((x) => x.id === id)!.amount;
describe('PIT roczny', () => {
  it('taxes only the excess over 120000 at 32 percent', () => {
    expect(annualTax(122999, 12, false).base).toBe(119999);
    expect(annualTax(123000, 12, false)).toMatchObject({
      pit: 10800,
      excess: 0,
    });
    expect(annualTax(124000, 12, false)).toMatchObject({
      pit: 11120,
      excess: 1000,
    });
  });
  it('applies the youth exemption before costs and both brackets', () => {
    expect(annualTax(85528, 12, true)).toMatchObject({ base: 0, pit: 0 });
    expect(annualTax(85528 + 124000, 12, true)).toMatchObject({
      exempt: 85528,
      base: 121000,
      pit: 11120,
    });
  });
  it('counts annual awards towards the tax threshold', () => {
    const b = { young: false, overrides: { base: 7500 } };
    expect(run('sg', { ...b, enabled: { '13': false } }).tax.excess).toBe(0);
    expect(run('sg', b).tax.excess).toBeGreaterThan(0);
  });
});
describe('Świadczenia', () => {
  it('lists Warsaw first and defaults both services to its rate unless opted out', () => {
    expect(counties[0]).toEqual(['1465', 'Warszawa · mazowieckie', 1800]);
    for (const force of ['sg', 'pol'] as const) {
      expect(run(force, {}).housingAllowance).toBe(1800);
      expect(run(force, { county: '' }).housingAllowance).toBe(0);
      expect(run(force, { enabled: { home: false } }).housingAllowance).toBe(0);
      expect(run(force, { quarters: true }).housingAllowance).toBe(0);
    }
  });
  it('covers both official county tables', () => {
    expect(new Set(counties.map((c) => c[0])).size).toBe(380);
    expect(run('pol', { county: '0202' }).housingAllowance).toBe(900);
    expect(run('sg', { county: '1465', quarters: true }).housingAllowance).toBe(
      0,
    );
  });
  it('adds housing for months served, uniform once, and neither to PIT', () => {
    const first = run('sg', { months: 8, county: '' });
    const withBenefits = run('sg', {
      months: 8,
      county: '1465',
      enabled: { uniform: true },
    });
    expect(withBenefits.tax).toEqual(first.tax);
    expect(withBenefits.annual - first.annual).toBeCloseTo(8 * 1800 + 565, 2);
    expect(withBenefits.average).toBeCloseTo(withBenefits.annual / 12, 2);
    expect(
      withBenefits.totalMonthlyTakeHome - first.totalMonthlyTakeHome,
    ).toBeCloseTo(1800, 2);
  });
  it('uses the police minimum period and accepts exceptions', () => {
    expect(value('pol', { months: 5 }, '13')).toBe(0);
    expect(value('pol', { months: 5, overrides: { '13': 900 } }, '13')).toBe(
      900,
    );
    expect(value('pol', { months: 6 }, '13')).toBeCloseTo(
      run('pol', {}).grossMonthly / 2,
      2,
    );
    expect(value('sg', { months: 3 }, '13')).toBe(1633.48);
  });
  it('keeps annual rewards out of the health base', () => {
    expect(run('sg', {}).health).toBeCloseTo(588.05 * 12, 2);
    expect(run('sg', {}).health).toBe(
      run('sg', { enabled: { '13': false } }).health,
    );
  });
  it('calculates KSP, OPP, border and uniform', () => {
    expect(value('pol', { enabled: { capital: true } }, 'capital')).toBe(711.6);
    expect(value('pol', { enabled: { opp: true } }, 'opp')).toBe(500);
    expect(value('sg', { enabled: { border: true } }, 'border')).toBe(584);
    expect(value('pol', { enabled: { uniform: true } }, 'uniform')).toBe(
      1638.9,
    );
    expect(
      value(
        'pol',
        { enabled: { uniform: true }, permanent: true, female: true },
        'uniform',
      ),
    ).toBe(2223.4);
  });
  it('keeps higher special award and calculates field days', () => {
    const b = {
      enabled: { trainer: true, special: true, field: true },
      overrides: { trainer: 300, special: 450 },
      fieldDays: 2,
    };
    expect(run('pol', b).grossMonthly - run('pol', {}).grossMonthly).toBe(450);
    expect(value('pol', b, 'field')).toBe(271.2);
  });
  it('counts eligible people, rounds hours and excludes settlement before permanent service', () => {
    expect(
      value('pol', { people: 2, enabled: { holiday: true } }, 'holiday'),
    ).toBe(1192);
    expect(
      value('sg', { hours: 1.2, enabled: { hours: true } }, 'hours'),
    ).toBeCloseTo(6533.9 / 86, 2);
    expect(value('pol', { enabled: { start: true } }, 'start')).toBe(0);
  });
  it('applies career milestones only at the given seniority', () => {
    expect(getSeniorityPercent(34)).toBe(32);
    expect(value('sg', { years: 15 }, 'long')).toBeCloseTo(
      4210 * 1.15 * 0.05,
      2,
    );
    expect(value('pol', { years: 28.5, enabled: { mot: true } }, 'mot')).toBe(
      2500,
    );
    expect(
      value('sg', { years: 20, enabled: { jubilee: true } }, 'jubilee'),
    ).toBe(5531.93);
  });
  it('does not transfer overrides to the other service', () => {
    const form = {
      ...DEFAULT_SALARY_FORM,
      benefits: { sg: { county: '1465', overrides: { home: 888 } } },
    };
    expect(calculatePoliceSalary(form).housingAllowance).toBe(1800);
    expect(calculateSgSalary(form).housingAllowance).toBe(888);
  });
});
