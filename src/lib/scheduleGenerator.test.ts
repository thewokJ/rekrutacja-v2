import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  calculateDocumentsProgress,
  daysUntil,
  generateWeeklyPlanEvents,
  getMedicalCertValidity,
  isWeekendIso,
  rescheduleOverdueMilestones,
  shiftUnfinishedPlanAToPlanB,
  snapOffWeekend,
} from './scheduleGenerator';
import type { CalendarEvent, DocumentItem, MilestoneItem } from '../types/app';

describe('scheduleGenerator', () => {
  it('calculates exact day differences to 8 mar and 28 cze 2027', () => {
    expect(daysUntil('2027-03-08', '2027-01-01')).toBe(66);
    expect(daysUntil('2027-06-28', '2027-01-01')).toBe(178);
    expect(addDaysIso('2027-01-01', 66)).toBe('2027-03-08');
  });

  it('shifts only unfinished Plan A milestones to Plan B', () => {
    const list: MilestoneItem[] = [
      {
        id: '1',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-01-10',
        title: 'Done task',
        description: '',
        category: 'dokumenty',
        priority: 'high',
        done: true,
        phase: 'F1',
      },
      {
        id: '2',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-02-01',
        title: 'Pending task',
        description: '',
        category: 'wiedza',
        priority: 'medium',
        done: false,
        phase: 'F2',
      },
    ];
    const shifted = shiftUnfinishedPlanAToPlanB(list);
    expect(shifted[0].plan).toBe('2027-03-08');
    expect(shifted[0].date).toBe('2027-01-10');
    expect(shifted[1].plan).toBe('2027-06-28');
    expect(shifted[1].date > '2027-02-01').toBe(true);
    expect(shifted[1].date <= '2027-06-28').toBe(true);
  });

  it('computes documents progress by formation', () => {
    const docs: DocumentItem[] = [
      { id: '1', formation: 'both', title: 'A', detail: '', group: 'wglad', required: true, status: 'done', note: '' },
      { id: '2', formation: 'sg', title: 'B', detail: '', group: 'zlozenie', required: true, status: 'todo', note: '' },
      { id: '3', formation: 'policja', title: 'C', detail: '', group: 'zlozenie', required: true, status: 'todo', note: '' },
    ];
    expect(calculateDocumentsProgress(docs, 'sg').total).toBe(2);
    expect(calculateDocumentsProgress(docs, 'sg').percent).toBe(50);
    expect(calculateDocumentsProgress(docs, 'both').total).toBe(3);
  });

  it('snaps weekend dates forward to Monday (or Friday when exceeding ceiling)', () => {
    // 2027-01-09 is Saturday, 2027-01-10 is Sunday
    expect(isWeekendIso('2027-01-09')).toBe(true);
    expect(isWeekendIso('2027-01-10')).toBe(true);
    expect(isWeekendIso('2027-01-11')).toBe(false);
    expect(snapOffWeekend('2027-01-09')).toBe('2027-01-11');
    expect(snapOffWeekend('2027-01-10')).toBe('2027-01-11');
    expect(snapOffWeekend('2027-03-06', '2027-03-07')).toBe('2027-03-05'); // Sat before Sun ceiling -> Fri
  });

  it('reschedules overdue milestones evenly, preserves order, skips weekends for docs, never moves rekrutacja', () => {
    const items: MilestoneItem[] = [
      {
        id: 'doc-1',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-01-08',
        title: 'Skompletuj teczkę',
        description: '',
        category: 'dokumenty',
        priority: 'high',
        done: false,
        phase: 'F1',
      },
      {
        id: 'fit-1',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-01-10',
        title: 'Test bazowy',
        description: '',
        category: 'sprawnosc',
        priority: 'medium',
        done: false,
        phase: 'F1',
      },
      {
        id: 'rec-1',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-01-05', // even if in past, recruitment date must never move
        title: 'Oficjalny nabór',
        description: '',
        category: 'rekrutacja',
        priority: 'high',
        done: false,
        phase: 'F4',
      },
    ];
    // today = 2027-01-15 -> tomorrow = 2027-01-16 (Saturday!)
    const res = rescheduleOverdueMilestones(items, '2027-01-15');
    expect(res.changedCount).toBe(2);
    expect(res.suggestPlanB).toBe(false);
    // doc-1 lands on Saturday 2027-01-16 -> snapped to Monday 2027-01-18
    expect(res.milestones[0].date).toBe('2027-01-18');
    expect(isWeekendIso(res.milestones[0].date)).toBe(false);
    // fit-1 distributed to ceiling 2027-03-07
    expect(res.milestones[1].date).toBe('2027-03-07');
    // recruitment date untouched
    expect(res.milestones[2].date).toBe('2027-01-05');
  });

  it('flags suggestPlanB when very few days remain before March 8', () => {
    const items: MilestoneItem[] = [
      {
        id: 'a1',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-01-08',
        title: 'A1',
        description: '',
        category: 'dokumenty',
        priority: 'high',
        done: false,
        phase: 'F1',
      },
      {
        id: 'a2',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-01-15',
        title: 'A2',
        description: '',
        category: 'wiedza',
        priority: 'medium',
        done: false,
        phase: 'F2',
      },
      {
        id: 'a3',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-02-01',
        title: 'A3',
        description: '',
        category: 'sprawnosc',
        priority: 'medium',
        done: false,
        phase: 'F3',
      },
    ];
    const res = rescheduleOverdueMilestones(items, '2027-03-04');
    expect(res.suggestPlanB).toBe(true);
    expect(res.changedCount).toBe(3);
  });

  it('computes 30-day SG medical certificate validity statuses', () => {
    expect(getMedicalCertValidity('2027-01-01', '2027-01-23')).toEqual({
      validUntil: '2027-01-31',
      daysLeft: 8,
      status: 'ok',
    });
    expect(getMedicalCertValidity('2027-01-01', '2027-01-24')).toEqual({
      validUntil: '2027-01-31',
      daysLeft: 7,
      status: 'warning',
    });
    expect(getMedicalCertValidity('2027-01-01', '2027-01-31')).toEqual({
      validUntil: '2027-01-31',
      daysLeft: 0,
      status: 'warning',
    });
    expect(getMedicalCertValidity('2027-01-01', '2027-02-01')).toEqual({
      validUntil: '2027-01-31',
      daysLeft: -1,
      status: 'expired',
    });
  });

  it('generates weekly plan events without duplicating IDs or overwriting manual events', () => {
    const manual: CalendarEvent = {
      id: 'manual-1',
      date: '2027-01-11',
      time: '09:00',
      title: 'Wizyta u lekarza',
      category: 'formalnosci',
      formation: 'sg',
      done: false,
    };
    const existingAutoDone: CalendarEvent = {
      id: 'auto-wk-2027-01-11-tsf',
      date: '2027-01-11',
      time: '18:00',
      durationMin: 60,
      title: 'Istniejący trening',
      category: 'sprawnosc',
      formation: 'sg',
      done: true,
    };

    const first = generateWeeklyPlanEvents('2027-01-11', 'Pompki', [manual, existingAutoDone]);
    // 2 existing + 3 remaining TSF (Śr/Pt/Nd) + 7 daily quiz = 12 total
    expect(first).toHaveLength(12);
    expect(first.find((e) => e.id === 'manual-1')).toEqual(manual);
    expect(first.find((e) => e.id === 'auto-wk-2027-01-11-tsf')).toEqual(existingAutoDone);

    // Śr (2027-01-13) and Pt (2027-01-15) prioritize weakest trial
    expect(first.find((e) => e.id === 'auto-wk-2027-01-13-tsf')?.title).toContain('Pompki');
    expect(first.find((e) => e.id === 'auto-wk-2027-01-15-tsf')?.title).toContain('Pompki');
    expect(first.find((e) => e.id === 'auto-wk-2027-01-17-tsf')?.time).toBe('18:00');
    expect(first.filter((e) => e.id.endsWith('-quiz'))).toHaveLength(7);
    expect(first.filter((e) => e.id.endsWith('-quiz')).every((e) => e.time === '20:00' && e.durationMin === 15)).toBe(true);

    // Idempotent on second run
    const second = generateWeeklyPlanEvents('2027-01-11', 'Pompki', first);
    expect(second).toHaveLength(12);
    expect(second).toEqual(first);
  });
});
