import type { AppState } from '../types/app';
import { calculateStreak } from './spacedRepetition';
import { todayIsoDate } from './scheduleGenerator';

export function progressFile(s: AppState) {
  return {
    kind: 'rekrutacja-progress-v1',
    quizAttempts: s.quizAttempts,
    fitnessLogs: s.fitnessLogs.map(({ notes, ...log }) => log),
    studyLog: s.studyLog ?? {},
    flashcards: s.flashcards,
    sopBest: s.sop?.best ?? 0,
  };
}
export function mergeProgress(s: AppState, text: string): AppState {
  const p = JSON.parse(text) as ReturnType<typeof progressFile>;
  const date = (v: unknown) =>
    typeof v === 'string' &&
    /^\d{4}-\d{2}-\d{2}/.test(v) &&
    Number.isFinite(Date.parse(v));
  if (
    p?.kind !== 'rekrutacja-progress-v1' ||
    !Array.isArray(p.quizAttempts) ||
    !Array.isArray(p.fitnessLogs) ||
    !p.studyLog ||
    !p.flashcards ||
    !Number.isInteger(p.sopBest) ||
    p.sopBest < 0 ||
    p.sopBest > 10
  )
    throw Error();
  for (const a of [...p.quizAttempts, ...p.fitnessLogs])
    if (
      !a ||
      typeof a.id !== 'string' ||
      !date(a.date) ||
      !['sg', 'policja'].includes(a.formation)
    )
      throw Error();
  for (const q of p.quizAttempts)
    if (
      !Number.isInteger(q.score) ||
      !Number.isInteger(q.total) ||
      q.total < 1 ||
      q.score < 0 ||
      q.score > q.total ||
      !Array.isArray(q.wrongQuestionIds) ||
      !q.wrongQuestionIds.every((id) => typeof id === 'string') ||
      !q.categoryBreakdown ||
      !Number.isFinite(q.durationSec)
    )
      throw Error();
  for (const f of p.fitnessLogs)
    if (!Number.isFinite(f.formation === 'sg' ? f.sgTotal : f.polTotal))
      throw Error();
  const studyLog = { ...s.studyLog };
  for (const [day, count] of Object.entries(p.studyLog)) {
    if (!date(day) || !Number.isSafeInteger(count) || count < 0) throw Error();
    studyLog[day] = Math.max(studyLog[day] ?? 0, count);
  }
  const flashcards = { ...s.flashcards };
  for (const [id, v] of Object.entries(p.flashcards)) {
    if (
      Object.hasOwn(Object.prototype, id) ||
      !date(v.lastReviewed) ||
      !Number.isInteger(v.reviews) ||
      typeof v.known !== 'boolean' ||
      (v.nextReviewDate !== undefined && !date(v.nextReviewDate))
    )
      throw Error();
    const prev = flashcards[id];
    if (
      !prev ||
      v.lastReviewed > prev.lastReviewed ||
      (v.lastReviewed === prev.lastReviewed && v.reviews > prev.reviews)
    )
      flashcards[id] = v;
  }
  function union<T extends { id: string; date: string }>(
    local: T[],
    remote: T[],
  ) {
    return Array.from(
      new Map([...remote, ...local].map((item) => [item.id, item])).values(),
    ).sort((a, b) => a.date.localeCompare(b.date));
  }
  return {
    ...s,
    studyLog,
    flashcards,
    quizAttempts: union(s.quizAttempts, p.quizAttempts),
    fitnessLogs: union(s.fitnessLogs, p.fitnessLogs),
    sop: { ...s.sop, best: Math.max(s.sop?.best ?? 0, p.sopBest) },
  };
}
export function progressStats(s: AppState) {
  const streak = calculateStreak(s.studyLog, todayIsoDate()).current;
  const days = Object.values(s.studyLog ?? {}).filter((v) => v > 0).length;
  const xp = days * 10 + s.quizAttempts.length * 5 + s.fitnessLogs.length * 10;
  const awards: [string, boolean][] = [
    ['Pierwszy test', s.quizAttempts.length > 0],
    ['Tydzień z rzędu', streak >= 7],
    [
      'Bez błędu',
      s.quizAttempts.some((q) => q.mode === 'exam' && q.score === q.total),
    ],
    ['Pięć treningów', s.fitnessLogs.length >= 5],
    ['SOP · komplet punktów', s.sop?.best === 10],
  ];
  return { streak, days, xp, awards, level: Math.floor(xp / 100) + 1 };
}
