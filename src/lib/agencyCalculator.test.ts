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
