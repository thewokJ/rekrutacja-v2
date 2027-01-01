import { addDaysIso } from './scheduleGenerator';
import type { FlashcardStatus } from '../types/app';

const INTERVAL_STEPS = [1, 3, 7, 14, 30] as const;

function nextKnownInterval(prevIntervalDays: number | undefined): number {
  const prev = prevIntervalDays ?? 0;
  for (const step of INTERVAL_STEPS) {
    if (step > prev) return step;
  }
  return INTERVAL_STEPS[INTERVAL_STEPS.length - 1];
}

export function updateFlashcardSrs(
  prev: FlashcardStatus | undefined,
  known: boolean,
  todayIso: string
): FlashcardStatus {
  const reviews = (prev?.reviews ?? 0) + 1;
  const prevEase = prev?.ease ?? 2.5;

  if (!known) {
    return {
      known: false,
      reviews,
      lastReviewed: todayIso,
      needsReview: true,
      intervalDays: 0,
      nextReviewDate: todayIso,
      ease: Math.max(1.3, Number((prevEase - 0.2).toFixed(2))),
    };
  }

  const intervalDays = nextKnownInterval(prev?.intervalDays);
  return {
    known: true,
    reviews,
    lastReviewed: todayIso,
    needsReview: false,
    intervalDays,
    nextReviewDate: addDaysIso(todayIso, intervalDays),
    ease: Math.min(2.8, Number((prevEase + 0.05).toFixed(2))),
  };
}

export function getDueQuestionIds(
  allIds: string[],
  flashcards: Record<string, FlashcardStatus>,
  todayIso: string
): string[] {
  const urgent: { id: string; date: string }[] = [];
  const scheduledDue: { id: string; date: string }[] = [];

  for (const id of allIds) {
    const fc = flashcards[id];
    if (!fc) continue;
    const dueDate = fc.nextReviewDate ?? fc.lastReviewed;
    if (fc.needsReview) {
      urgent.push({ id, date: dueDate });
    } else if (fc.nextReviewDate && fc.nextReviewDate <= todayIso) {
      scheduledDue.push({ id, date: fc.nextReviewDate });
    }
  }

  urgent.sort((a, b) => a.date.localeCompare(b.date));
  scheduledDue.sort((a, b) => a.date.localeCompare(b.date));

  return [...urgent.map((u) => u.id), ...scheduledDue.map((s) => s.id)];
}

export function recordStudyActivity(
  studyLog: Record<string, number> | undefined,
  count: number,
  todayIso: string
): Record<string, number> {
  const safeCount = Math.max(0, Math.round(count));
  const next: Record<string, number> = { ...(studyLog ?? {}) };
  if (safeCount === 0) return next;
  next[todayIso] = (next[todayIso] ?? 0) + safeCount;
  return next;
}

export function calculateStreak(
  studyLog: Record<string, number> | undefined,
  todayIso: string
): { current: number; todayCount: number } {
  const log = studyLog ?? {};
  const todayCount = log[todayIso] ?? 0;

  let cursor = todayCount > 0 ? todayIso : addDaysIso(todayIso, -1);
  let current = 0;

  while ((log[cursor] ?? 0) > 0) {
    current += 1;
    cursor = addDaysIso(cursor, -1);
  }

  return { current, todayCount };
}

export function prioritizeErrors<T extends {id:string}>(pool:T[],history:{wrongQuestionIds:string[]}[]){
 const misses=new Map<string,number>();
 for(const attempt of history.slice(-20))for(const id of attempt.wrongQuestionIds??[])misses.set(id,(misses.get(id)??0)+1);
 return [...pool].sort((a,b)=>(misses.get(b.id)??0)-(misses.get(a.id)??0));
}
