import { it, expect } from 'vitest';
import {
  initialCareer as c,
  forecast,
  services,
  pension,
  total,
  paymentCalendar,
  careerYear,
} from './career';
const rows = forecast(c);
it('models training, tax relief and full years', () => {
  expect(rows.length).toBe(36);
  expect(rows[0].sg.home).toBe(0);
  expect(rows[1].sg.home).toBe(1800);
  expect(rows[3].pol.young).toBe(true);
  expect(rows[4].pol.young).toBe(false);
  expect(total(rows, 'sg', 1)).toBe(rows[0].sg.annual);
  expect(total(rows, 'sg', 0)).toBe(0);
});
it('applies separate school durations, degree credit and hypothetical promotions', () => {
  const studies = forecast({ ...c, studies: true, degree: 3 });
  expect(studies[3].sg.group).toBe('05');
  expect(studies[3].pol.training).toBe(true);
  expect(studies[4].pol.group).toBe('6');
  expect(studies[0].sop.monthly).toBeGreaterThan(rows[0].sop.monthly);
  const later = { ...c, promotions: true, delay: 1 };
  expect(careerYear(later, 'sg', 5).group).toBe('02');
  expect(careerYear(later, 'sg', 6).group).toBe('03');
});
it('caps the pension and excludes housing', () => {
  const other = forecast({ ...c, housing: false });
  for (const k of services) {
    expect(pension(rows, k, 24).gross).toBe(0);
    expect(pension(rows, k, 25).percent).toBe(60);
    expect(pension(rows, k, 35).percent).toBe(75);
    expect(pension(rows, k, 30).gross).toBe(pension(other, k, 30).gross);
  }
});
it('reconciles all monthly payments with annual totals', () => {
  for (const r of rows)
    for (const k of services) {
      const a = paymentCalendar(r[k], 2, 1234, 7);
      expect(a.reduce((s, d) => s + d.net, 0)).toBeCloseTo(
        r[k].annual + 1234,
        2,
      );
      expect(a[11].excess).toBe(r[k].excess);
    }
});
