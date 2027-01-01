import { expect, it } from 'vitest';
import { DEFAULT_SALARY_FORM as defaults } from '../data/salaryTables';
import { calculate } from './salaryCalculator';
import { calculateAgency } from './agencyCalculator';
import { comparisonForm } from './salaryComparison';

it('compares all services under the same conditions without changing saved profiles', () => {
  const form = {
    ...defaults,
    benefits: {
      sg: { county: '1465', years: 3, young: true, overrides: { home: 1250 } },
    },
    agencies: { sop: { years: 5, home: 1100 } },
    comparison: { county: '2062', young: false, years: 9 },
  };
  const view = comparisonForm(form);
  for (const r of [
    calculate(view, 'sg'),
    calculate(view, 'pol'),
    calculateAgency(view, 'sop'),
  ]) {
    expect(r.years).toBe(9);
    expect(r.young).toBe(false);
    expect(r.housingAllowance).toBe(930);
  }
  expect(calculate(form, 'sg').housingAllowance).toBe(1250);
  expect(calculateAgency(form, 'sop').years).toBe(5);
});
it('keeps individual eligibility and comparison overrides', () => {
  const view = comparisonForm({
    ...defaults,
    comparison: {
      county: '1465',
      young: true,
      years: 2,
      amounts: { pol: 900 },
    },
    benefits: { sg: { quarters: true } },
  });
  expect(calculate(view, 'sg').housingAllowance).toBe(0);
  expect(calculate(view, 'pol').housingAllowance).toBe(900);
  expect(calculateAgency(view, 'sop').housingAllowance).toBe(1800);
});
