import type { CalendarEvent, DocumentItem, MilestoneItem, TargetPlan } from '../types/app';

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysUntil(targetDateIso: string, fromDateIso: string = todayIsoDate()): number {
  const [ty, tm, td] = targetDateIso.split('-').map(Number);
  const [fy, fm, fd] = fromDateIso.split('-').map(Number);
  const target = Date.UTC(ty, tm - 1, td);
  const from = Date.UTC(fy, fm - 1, fd);
  return Math.round((target - from) / (1000 * 60 * 60 * 24));
}

export function addDaysIso(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

export function formatDatePl(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const months = [
    'stycznia',
    'lutego',
    'marca',
    'kwietnia',
    'maja',
    'czerwca',
    'lipca',
    'sierpnia',
    'września',
    'października',
    'listopada',
    'grudnia',
  ];
  return `${d} ${months[m - 1] ?? ''} ${y}`;
}

export function formatShortDatePl(dateIso: string): string {
  const [, m, d] = dateIso.split('-').map(Number);
  const months = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
  return `${d} ${months[m - 1] ?? ''}`;
}

export function calculateDocumentsProgress(
  docs: DocumentItem[],
  formation: 'sg' | 'policja' | 'both'
): { done: number; inProgress: number; total: number; percent: number } {
  const filtered = docs.filter((d) =>
    formation === 'both' ? true : d.formation === 'both' || d.formation === formation
  );
  const total = filtered.length;
  const done = filtered.filter((d) => d.status === 'done').length;
  const inProgress = filtered.filter((d) => d.status === 'in_progress').length;
  const percent = total === 0 ? 0 : Math.round(((done + inProgress * 0.4) / total) * 100);
  return { done, inProgress, total, percent };
}

export function shiftUnfinishedPlanAToPlanB(
  milestones: MilestoneItem[],
  fromPlan: TargetPlan = '2027-03-08',
  toPlan: TargetPlan = '2027-06-28'
): MilestoneItem[] {
  const offsetDays = daysUntil(toPlan, fromPlan); // +112 days
  return milestones.map((m) => {
    if (m.plan === fromPlan && !m.done) {
      const shifted = addDaysIso(m.date, Math.max(21, Math.min(offsetDays, 105)));
      const clamped = shifted > toPlan ? toPlan : shifted;
      return {
        ...m,
        plan: toPlan,
        date: clamped,
      };
    }
    return m;
  });
}

export function isWeekendIso(dateIso: string): boolean {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dow === 0 || dow === 6; // Sun = 0, Sat = 6
}

/** Moves weekend dates to next Monday (or previous Friday if exceeding maxDateIso). */
export function snapOffWeekend(dateIso: string, maxDateIso?: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (dow !== 0 && dow !== 6) return dateIso;
  const forwardDays = dow === 6 ? 2 : 1;
  const nextMon = addDaysIso(dateIso, forwardDays);
  if (maxDateIso && nextMon > maxDateIso) {
    const backDays = dow === 6 ? -1 : -2;
    return addDaysIso(dateIso, backDays);
  }
  return nextMon;
}

export function isOverdueMilestone(m: MilestoneItem, todayIso: string = todayIsoDate()): boolean {
  return !m.done && m.category !== 'rekrutacja' && m.date < todayIso;
}

export function getOverdueMilestones(
  milestones: MilestoneItem[],
  todayIso: string = todayIsoDate()
): MilestoneItem[] {
  return milestones.filter((m) => isOverdueMilestone(m, todayIso));
}

function getCeilingForPlan(plan: MilestoneItem['plan'], fromIso: string): string {
  if (plan === '2027-03-08') return '2027-03-07';
  if (plan === '2027-06-28') return '2027-06-27';
  if (plan === 'policja') {
    if (fromIso < '2027-06-14') return '2027-06-14';
    if (fromIso < '2027-09-28') return '2027-09-28';
    return '2027-12-29';
  }
  return '2027-06-27';
}

export interface RescheduleResult {
  milestones: MilestoneItem[];
  changedCount: number;
  suggestPlanB: boolean;
}

/**
 * Evenly redistributes overdue unfinished non-recruitment milestones between tomorrow
 * and the target plan ceiling (preserving order). Skips weekends for `dokumenty` and
 * `formalnosci`. Flags `suggestPlanB: true` when Plan A (8 mar 2027) lacks breathing room.
 */
export function rescheduleOverdueMilestones(
  milestones: MilestoneItem[],
  todayIso: string = todayIsoDate()
): RescheduleResult {
  const overdue = getOverdueMilestones(milestones, todayIso);
  if (overdue.length === 0) {
    return { milestones, changedCount: 0, suggestPlanB: false };
  }

  const tomorrow = addDaysIso(todayIso, 1);
  const priorityOrder = { high: 0, medium: 1, low: 2 };

  // Group overdue milestones by target plan so each plan spreads evenly to its own ceiling
  const byPlan = new Map<MilestoneItem['plan'], MilestoneItem[]>();
  for (const m of overdue) {
    const arr = byPlan.get(m.plan) ?? [];
    arr.push(m);
    byPlan.set(m.plan, arr);
  }

  const newDates = new Map<string, string>();
  let suggestPlanB = false;

  for (const [plan, items] of byPlan.entries()) {
    const sorted = [...items].sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) return dateCmp;
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    const ceiling = getCeilingForPlan(plan, tomorrow);
    const availableDays = daysUntil(ceiling, tomorrow);

    if (plan === '2027-03-08' && (availableDays < sorted.length * 2 || availableDays < 5)) {
      suggestPlanB = true;
    }

    const span = Math.max(0, availableDays);
    sorted.forEach((m, idx) => {
      const stepOffset =
        sorted.length === 1
          ? 0
          : Math.round((idx * span) / (sorted.length - 1));
      let assigned = addDaysIso(tomorrow, stepOffset);
      if (assigned > ceiling) assigned = ceiling;
      if (assigned < tomorrow) assigned = tomorrow;

      if (m.category === 'dokumenty' || m.category === 'formalnosci') {
        const snapped = snapOffWeekend(assigned, ceiling);
        assigned = snapped >= tomorrow ? snapped : assigned;
      }
      newDates.set(m.id, assigned);
    });
  }

  let changedCount = 0;
  const updated = milestones.map((m) => {
    const nextDate = newDates.get(m.id);
    if (nextDate && nextDate !== m.date) {
      changedCount += 1;
      return { ...m, date: nextDate };
    }
    return m;
  });

  return { milestones: updated, changedCount, suggestPlanB };
}

export function syncMilestonesToEvents(
  milestones: MilestoneItem[],
  existingEvents: CalendarEvent[]
): CalendarEvent[] {
  const manualEvents = existingEvents.filter((e) => !e.milestoneId);
  const milestoneEvents: CalendarEvent[] = milestones.map((m) => ({
    id: `ev-ms-${m.id}`,
    date: m.date,
    title: m.title,
    description: m.description,
    category: m.category,
    formation: m.formation,
    done: m.done,
    milestoneId: m.id,
  }));
  return [...manualEvents, ...milestoneEvents].sort((a, b) => a.date.localeCompare(b.date));
}

export interface MedicalCertValidity {
  validUntil: string;
  daysLeft: number;
  status: 'ok' | 'warning' | 'expired';
}

/**
 * SG TSF medical certificate is valid for 30 days from its issue date.
 */
export function getMedicalCertValidity(
  issueDateIso: string,
  todayIso: string = todayIsoDate()
): MedicalCertValidity {
  const validUntil = addDaysIso(issueDateIso, 30);
  const daysLeft = daysUntil(validUntil, todayIso);
  const status: MedicalCertValidity['status'] =
    daysLeft < 0 ? 'expired' : daysLeft <= 7 ? 'warning' : 'ok';
  return { validUntil, daysLeft, status };
}

/**
 * Generates a weekly recurring plan starting from a Monday ISO date:
 * - Pn / Śr / Pt / Nd training blocks at 18:00 (60 min), focusing on `weakestSgTrialLabel` on Śr/Pt
 * - Daily "10 pytań testu wiedzy" blocks at 20:00 (15 min)
 * Skips any auto-generated ID (`auto-wk-${date}-${kind}`) that already exists and never deletes/overwrites manual events.
 */
export function generateWeeklyPlanEvents(
  weekStartMondayIso: string,
  weakestSgTrialLabel: string | undefined,
  existingEvents: CalendarEvent[]
): CalendarEvent[] {
  const existingIds = new Set(existingEvents.map((e) => e.id));
  const generated: CalendarEvent[] = [];

  const trainingSchedule: { offset: number; title: string; description: string }[] = [
    {
      offset: 0,
      title: 'Trening TSF: ogólnorozwojowy i technika',
      description: 'Rozgrzewka, technika koperty oraz zestaw siłowo-wytrzymałościowy pod SG i KSP.',
    },
    {
      offset: 2,
      title: weakestSgTrialLabel
        ? `Trening TSF (priorytet): ${weakestSgTrialLabel}`
        : 'Trening TSF: siła i wytrzymałość',
      description: weakestSgTrialLabel
        ? `Blok ukierunkowany na najsłabszą próbę SG (${weakestSgTrialLabel}) + mobilność.`
        : 'Seria prób testowych pod normy SG/KSP oraz praca nad tempem.',
    },
    {
      offset: 4,
      title: weakestSgTrialLabel
        ? `Trening TSF (priorytet): ${weakestSgTrialLabel}`
        : 'Trening TSF: szybkość i koperta',
      description: weakestSgTrialLabel
        ? `Powtórzenie i progres w próbie ${weakestSgTrialLabel} + interwały pod bieg.`
        : 'Bieg ze zmianą kierunku (koperta), skoczność i core.',
    },
    {
      offset: 6,
      title: 'Trening TSF: rozbieganie i rozciąganie',
      description: 'Luźny bieg tlenowy pod 1000 m / wahadłowy + skłon w przód (utrzymanie 3 s).',
    },
  ];

  for (const session of trainingSchedule) {
    const date = addDaysIso(weekStartMondayIso, session.offset);
    const id = `auto-wk-${date}-tsf`;
    if (!existingIds.has(id)) {
      generated.push({
        id,
        date,
        time: '18:00',
        durationMin: 60,
        title: session.title,
        description: session.description,
        category: 'sprawnosc',
        formation: 'sg',
        done: false,
      });
    }
  }

  for (let offset = 0; offset < 7; offset += 1) {
    const date = addDaysIso(weekStartMondayIso, offset);
    const id = `auto-wk-${date}-quiz`;
    if (!existingIds.has(id)) {
      generated.push({
        id,
        date,
        time: '20:00',
        durationMin: 15,
        title: '10 pytań testu wiedzy',
        description: 'Krótka codzienna powtórka w trybie nauki lub fiszek (SRS).',
        category: 'wiedza',
        formation: 'both',
        done: false,
      });
    }
  }

  if (generated.length === 0) return existingEvents;

  return [...existingEvents, ...generated].sort(
    (a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '')
  );
}
