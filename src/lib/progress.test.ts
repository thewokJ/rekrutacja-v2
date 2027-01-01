import { it, expect } from 'vitest';
import { createDefaultState } from '../data/defaultPlans';
import { progressFile, mergeProgress, progressStats } from './progress';
it('merges without duplicating activity or including private notes and measurements', () => {
  const s = createDefaultState();
  s.personalNotes = 'private note';
  s.measurements = [{ date: '2027-01-03', kg: 72, cm: 82 }];
  s.fitnessLogs = [
    {
      id: 'one',
      date: '2027-01-01',
      formation: 'sg',
      sgTotal: 20,
      notes: 'private note',
    },
  ];
  s.studyLog = { '2027-01-01': 2 };
  const text = JSON.stringify(progressFile(s));
  expect(text).not.toContain('private note');
  expect(text).not.toContain('measurements');
  const local = createDefaultState();
  local.studyLog = { '2027-01-01': 7 };
  const once = mergeProgress(local, text);
  expect(once.fitnessLogs.length).toBe(1);
  expect(once.studyLog?.['2027-01-01']).toBe(7);
  expect(mergeProgress(once, text)).toEqual(once);
  expect(progressStats(once).xp).toBe(20);
});
it('rejects invalid progress files', () => {
  const state = createDefaultState();
  expect(() => mergeProgress(state, '{}')).toThrow();
  expect(() =>
    mergeProgress(
      state,
      JSON.stringify({ ...progressFile(state), quizAttempts: [{}] }),
    ),
  ).toThrow();
});
