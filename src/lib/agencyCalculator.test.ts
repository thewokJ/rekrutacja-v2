import { sopProfile } from '../data/agencyPay';
import { expect, it } from 'vitest';
import { DEFAULT_SALARY_FORM as form } from '../data/salaryTables';
import { calculateAgency } from './agencyCalculator';

it('SOP kursant includes both salary components and the minimum special allowance', () => {
  const r = calculateAgency(form, 'sop');
  expect(r.grossMonthly).toBe(6049.9);
  expect(r.annualGross).toBe(r.grossMonthly);
});
it('uses SOP seniority and keeps net benefits outside the tax base', () => {
  const sop = { years: 21, group: '11' };
  const base = calculateAgency({ ...form, agencies: { sop } }, 'sop');
  const extra = calculateAgency(
    { ...form, agencies: { sop: { ...sop, home: 1000, uniform: 1200 } } },
    'sop',
  );
  expect(base.percent).toBe(20);
  expect(base.baseSalary).toBe(5580);
  expect(extra.tax).toEqual(base.tax);
  expect(extra.annual).toBeCloseTo(base.annual + 13200);
});

it('uses the SOP county rate unless manually changed or disabled', () => {
  const pay = (options: { homeEnabled?: boolean; home?: number }) =>
    calculateAgency(
      { ...form, agencies: { sop: { county: '1465', ...options } } },
      'sop',
    );
  expect(pay({}).housingAllowance).toBe(1800);
  expect(pay({ home: 1200 }).housingAllowance).toBe(1200);
  expect(pay({ home: 1200, homeEnabled: false }).housingAllowance).toBe(0);
  expect(pay({}).annual - pay({ homeEnabled: false }).annual).toBeCloseTo(
    21600,
  );
});
it('credits a completed three-year degree without changing the SOP post or rank', () => {
  const pay = (id: 'graduate' | 'student') =>
    calculateAgency({ ...form, agencies: { sop: sopProfile(id) } }, 'sop');
  const a = pay('student'),
    b = pay('graduate');
  expect(b.rank).toBe(a.rank);
  expect(b.group).toEqual(a.group);
  expect(b.percent).toBe(3);
  expect(a.percent).toBe(0);
});
