import { describe, expect, it } from 'vitest';
import { DEFAULT_SALARY_FORM } from '../data/salaryTables';
import { calculate } from './salaryCalculator';
import { cities, pay, payDefaults, jobs } from '../municipal/model';
import { cityStudyPreset, serviceStudyPreset } from './studyPresets';
describe('Presety studiów', () => {
  for (const key of ['sg', 'pol'] as const)
    it(key + ' rozdziela studia i mianowanie po studiach', () => {
      const form = {
        ...DEFAULT_SALARY_FORM,
        under26: false,
        housingAllowance: 1800,
      };
      const during = serviceStudyPreset(form, key, 'student');
      const after = serviceStudyPreset(during, key, 'graduate');
      const other = key === 'sg' ? 'pol' : 'sg';
      expect(after[other]).toEqual(form[other]);
      expect(during.benefits?.[key]?.quarters).toBe(true);
      expect(calculate(during, key).housingAllowance).toBe(0);
      expect(after.benefits?.[key]?.quarters).toBe(false);
      expect(after[key].rankId).toBe(
        key === 'sg' ? 'ml_chorazy' : 'podkomisarz',
      );
      expect(calculate(after, key).years).toBe(key === 'sg' ? 3 : 4);
      expect(calculate(after, key).young).toBe(false);
      expect(calculate(after, key).grossMonthly).toBeGreaterThan(
        calculate(during, key).grossMonthly,
      );
    });
  for (const c of cities)
    it(c + ' zachowuje ZUS, PPK i wybraną ulgę', () => {
      const initial = { ...payDefaults(c), young: true, ppk: 2 };
      const a = cityStudyPreset(c, initial, 'student'),
        b = cityStudyPreset(c, a, 'graduate');
      expect(a.base).toBe(4950);
      expect(jobs[b.job]).toBe('Młodszy inspektor');
      expect(b).toMatchObject({ base: 5090, years: 0, ppk: 2, young: true });
      expect(pay(a).zus).toBeGreaterThan(0);
      expect(pay(b).monthly).toBeGreaterThan(pay(a).monthly);
    });
});
