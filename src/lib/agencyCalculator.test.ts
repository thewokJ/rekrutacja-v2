import { expect, it } from 'vitest';
import { DEFAULT_SALARY_FORM as form } from '../data/salaryTables';
import { calculateAgency } from './agencyCalculator';

it('SOP kursant includes both salary components and the minimum special allowance', () => {
  const r = calculateAgency(form, 'sop');
  expect(r.grossMonthly).toBe(6049.9);
  expect(r.annualGross).toBe(r.grossMonthly);
});
it('ABW constrains pay to the selected group and applies the capital allowance', () => {
  const r = calculateAgency(
    {
      ...form,
      agencies: {
        abw: {
          group: '0',
          rate: 20000,
          capital: true,
          young: false,
          thirteenth: false,
        },
      },
    },
    'abw',
  );
  expect(r.baseSalary).toBe(18300);
  expect(r.grossMonthly).toBe(18300 + 800 + 50 + 711.6);
  expect(r.tax.excess).toBeGreaterThan(0);
  expect(r.annualGross).toBe(0);
});
it('keeps seniority schedules and net benefits independent', () => {
  const data = {
    ...form,
    agencies: {
      abw: { years: 21, home: 1000, uniform: 1200 },
      sop: { years: 21 },
    },
  };
  const a = calculateAgency(data, 'abw');
  const s = calculateAgency(data, 'sop');
  expect(a.percent).toBe(21);
  expect(s.percent).toBe(20);
  expect(s.free).toBe(0);
  expect(a.annual).toBeCloseTo(
    calculateAgency({ ...form, yearsOfService: 21 }, 'abw').annual + 13200,
  );
});
