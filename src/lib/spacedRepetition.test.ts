import { describe, expect, it } from 'vitest';
import {
  calculateStreak,
  getDueQuestionIds,
  recordStudyActivity,
  updateFlashcardSrs,
} from './spacedRepetition';

describe('updateFlashcardSrs', () => {
  it('progresses known cards through 1 -> 3 -> 7 -> 14 -> 30 -> 30 days', () => {
    const d0 = '2027-01-10';
    const s1 = updateFlashcardSrs(undefined, true, d0);
    expect(s1.intervalDays).toBe(1);
    expect(s1.nextReviewDate).toBe('2027-01-11');
    expect(s1.needsReview).toBe(false);
    expect(s1.known).toBe(true);

    const s2 = updateFlashcardSrs(s1, true, '2027-01-11');
    expect(s2.intervalDays).toBe(3);
    expect(s2.nextReviewDate).toBe('2027-01-14');

    const s3 = updateFlashcardSrs(s2, true, '2027-01-14');
    expect(s3.intervalDays).toBe(7);

    const s4 = updateFlashcardSrs(s3, true, '2027-01-21');
    expect(s4.intervalDays).toBe(14);

    const s5 = updateFlashcardSrs(s4, true, '2027-02-04');
    expect(s5.intervalDays).toBe(30);

    const s6 = updateFlashcardSrs(s5, true, '2027-03-06');
    expect(s6.intervalDays).toBe(30);
    expect(s6.reviews).toBe(6);
  });

  it('resets interval and flags needsReview when marked unknown', () => {
    const prev = updateFlashcardSrs(undefined, true, '2027-01-10');
    const reset = updateFlashcardSrs(prev, false, '2027-01-12');
    expect(reset.intervalDays).toBe(0);
    expect(reset.nextReviewDate).toBe('2027-01-12');
    expect(reset.needsReview).toBe(true);
    expect(reset.known).toBe(false);
    expect(reset.reviews).toBe(2);
  });
});

describe('getDueQuestionIds', () => {
  it('returns needsReview cards first, followed by due scheduled cards', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'];
    const cards = {
      a: {
        known: true,
        reviews: 2,
        lastReviewed: '2027-01-01',
        needsReview: false,
        intervalDays: 7,
        nextReviewDate: '2027-01-20',
      },
      b: {
        known: true,
        reviews: 1,
        lastReviewed: '2027-01-09',
        needsReview: false,
        intervalDays: 1,
        nextReviewDate: '2027-01-10',
      },
      c: {
        known: false,
        reviews: 1,
        lastReviewed: '2027-01-08',
        needsReview: true,
        intervalDays: 0,
        nextReviewDate: '2027-01-08',
      },
      d: {
        known: false,
        reviews: 1,
        lastReviewed: '2027-01-05',
        needsReview: true,
        intervalDays: 0,
        nextReviewDate: '2027-01-05',
      },
    };
    expect(getDueQuestionIds(ids, cards, '2027-01-10')).toEqual(['d', 'c', 'b']);
  });
});

describe('studyLog & streak', () => {
  it('accumulates activity and computes consecutive streak accurately', () => {
    let log = recordStudyActivity(undefined, 5, '2027-01-08');
    log = recordStudyActivity(log, 10, '2027-01-09');
    log = recordStudyActivity(log, 4, '2027-01-10');
    log = recordStudyActivity(log, 6, '2027-01-10');

    expect(calculateStreak(log, '2027-01-10')).toEqual({ current: 3, todayCount: 10 });
    expect(calculateStreak(log, '2027-01-11')).toEqual({ current: 3, todayCount: 0 });
    expect(calculateStreak(log, '2027-01-12')).toEqual({ current: 0, todayCount: 0 });
  });
});

it('prioritizes repeated mistakes within the latest twenty sessions', async () => {
 const {prioritizeErrors}=await import('./spacedRepetition');
 const pool=[{id:'one'},{id:'often'}];
 expect(prioritizeErrors(pool,[{wrongQuestionIds:['often']},{wrongQuestionIds:['one','often']}])[0].id).toBe('often');
 expect(pool[0].id).toBe('one');
});
