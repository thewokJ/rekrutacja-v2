import { it, expect } from 'vitest';
import { sopScore } from './sop';
it('requires a score in each SOP trial', () => {
  expect(sopScore(false, 29, [12, 56, 10, 0]).pass).toBe(false);
  expect(sopScore(false, 29, [12, 56, 10, 30.5]).total).toBe(12);
  expect(sopScore(true, 30, [0, 52, 7.5, 32.5]).total).toBe(12);
  expect(sopScore(true, 30, [0, 43, 5.5, 34]).pass).toBe(false);
  expect(sopScore(true, 31, [0, 43, 5.5, 34]).pass).toBe(true);
});
