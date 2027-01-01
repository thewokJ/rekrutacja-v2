import { describe, it, expect } from 'vitest';
import {
  pay,
  payDefaults,
  restore,
  profile,
  load,
  cities,
  names,
  evaluate,
  floorFor,
  jobs,
} from './model';
import { questionsFor } from './questions';
describe('Straż miejska', () => {
  it('has a shared core and a distinct local bank in each city', () => {
    const unique = new Set<string>();
    for (const city of cities) {
      const questions = questionsFor(city);
      expect(questions).toHaveLength(185);
      expect(questions.filter((q) => q.topic === names[city])).toHaveLength(25);
      expect(new Set(questions.map((q) => q.id)).size).toBe(185);
      for (const q of questions) {
        unique.add(q.prompt);
        expect(q.why.length).toBeGreaterThan(10);
        expect(q.wrong[0]).toBeTruthy();
        expect(q.wrong).not.toContain(q.correct);
        expect(new URL(q.source).protocol).toBe('https:');
      }
    }
    expect(unique.size).toBe(235);
  });
  it('keeps progress separate and validates a backup', () => {
    const s = load();
    s.profiles.rybnik.docs.push('1');
    s.city = 'rybnik';
    expect(restore(JSON.stringify(s))).toEqual(s);
    expect(s.profiles.lomza).toEqual(profile('lomza'));
    expect(() => restore('{"version":1}')).toThrow();
    s.profiles.warszawa.salary.months = 13;
    expect(() => restore(JSON.stringify(s))).toThrow();
  });
  it('checks all six Warsaw exercises with inclusive thresholds', () => {
    const w = {
      day: '2027-01-01',
      values: [18, 18, 22, 34],
      front: true,
      back: true,
    };
    expect(evaluate(w).every(Boolean)).toBe(true);
    expect(
      evaluate({
        ...w,
        values: [17, 17, 21, 34.01],
        front: false,
        back: false,
      }).some(Boolean),
    ).toBe(false);
    expect(evaluate({ ...w, values: [18, 18, 22, 0] })[3]).toBe(false);
  });
  const base = payDefaults('warszawa');
  it('distinguishes confirmed salaries and statutory minima', () => {
    expect(payDefaults('lomza').base).toBe(0);
    expect(payDefaults('rybnik').base).toBe(0);
    expect(pay({ ...base, years: 25 }).gross).toBe(8640);
    expect(pay({ ...base, years: 4 }).gross).toBe(7200);
    expect(pay({ ...base, years: 5 }).gross).toBe(7560);
    for (const city of cities)
      jobs.forEach((_, i) => expect(floorFor(city, i)).toBeGreaterThan(0));
    expect(floorFor('lomza', 15)).toBe(5410);
    expect(floorFor('rybnik', 15)).toBe(5630);
  });
  it('uses employment contributions and specific annual pay', () => {
    const r = pay(base);
    expect(r.zus).toBeCloseTo((86400 + 7344) * 0.1371, 2);
    expect(r.thirteenth).toBe(7344);
    expect(pay({ ...base, months: 5 }).thirteenth).toBe(0);
    expect(pay({ ...base, months: 6 }).thirteenth).toBe(3672);
    expect(
      pay({ ...base, months: 3, manual13: true, annual: 100 }).thirteenth,
    ).toBe(100);
    expect(pay({ ...base, years: 20, jubilee: true }).jubilee).toBe(6480);
    expect(pay({ ...base, ppk: 2 }).annual).toBeLessThan(r.annual);
    expect(pay({ ...base, night: 10, hours: 160 }).night).toBe(61.88);
  });
  it('separates youth relief and the second PIT bracket', () => {
    const r = pay({ ...base, base: 16000 });
    expect(r.excess).toBe(r.base - 120000);
    expect(r.pit).toBe(Math.round(10800 + r.excess * 0.32));
    const young = pay({ ...base, young: true });
    expect(young.exempt).toBe(85528);
    expect(young.pit).toBe(0);
    expect(pay({ ...base, social: 300 }).annual - pay(base).annual).toBeCloseTo(
      300,
    );
  });
});
