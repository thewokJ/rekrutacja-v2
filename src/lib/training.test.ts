import { it, expect } from 'vitest';
import { trend, pace } from './training';
it('estimates the points threshold with distinct measurement dates', () => {
  const logs = [1, 2, 3].map((d) => ({
    date: '2027-01-0' + d,
    id: String(d),
    formation: 'sg' as const,
    sgTotal: 10 + d,
  }));
  expect(trend(logs, 'sg')).toContain('2027-01-05');
  expect(trend(logs.slice(0, 2), 'sg')).toContain('trzech');
  expect(pace(600, 180)).toBe('5:00 min/km');
});
