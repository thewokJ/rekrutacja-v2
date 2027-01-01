import { Frontier } from '../components/Frontier';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Dumbbell,
  FileCheck2,
  Flame,
  RotateCcw,
  Stethoscope,
  Zap,
} from 'lucide-react';
import { SG_UNITS } from '../data/units';
import { scorePolicjaFitness, scoreSgFitness } from '../lib/fitnessScoring';
import {
  calculateDocumentsProgress,
  daysUntil,
  formatDatePl,
  formatShortDatePl,
  getMedicalCertValidity,
  todayIsoDate,
} from '../lib/scheduleGenerator';
import { calculateStreak } from '../lib/spacedRepetition';
import type { AppState, NavTab } from '../types/app';

interface DashboardViewProps {
  onToggleEvent: (id: string) => void;
  onTrain: () => void;
  state: AppState;
  onNavigate: (tab: NavTab) => void;
  onToggleMilestone: (id: string) => void;
  onSwitchPlan: (plan: '2027-03-08' | '2027-06-28') => void;
  rescheduleNotice: { changedCount: number; suggestPlanB: boolean } | null;
  onUndoReschedule: () => void;
  onShiftToPlanB: () => void;
  onStartQuickSession: () => void;
}

export function DashboardView({
  state,
  onNavigate,
  onToggleEvent,
  onTrain,
  onToggleMilestone,
  onSwitchPlan,
  rescheduleNotice,
  onUndoReschedule,
  onShiftToPlanB,
  onStartQuickSession,
}: DashboardViewProps) {
  const { profile, documents, milestones, quizAttempts, sgInputs, polInputs } = state;

  const docProgress = calculateDocumentsProgress(documents, profile.activeFormation);
  const sgScore = scoreSgFitness(sgInputs, profile.gender, profile.ageGroup);
  const polScore = scorePolicjaFitness(polInputs);

  const relevantAttempts = quizAttempts.filter((a) =>
    profile.activeFormation === 'both' ? true : a.formation === profile.activeFormation,
  );
  const avgQuizPct =
    relevantAttempts.length > 0
      ? Math.round(
          (relevantAttempts
            .slice(-5)
            .reduce((acc, a) => acc + (a.total > 0 ? a.score / a.total : 0), 0) /
            Math.min(5, relevantAttempts.length)) *
            100,
        )
      : null;

  const filteredMilestones = milestones.filter((m) => {
    if (profile.activeFormation === 'sg') return m.formation !== 'policja';
    if (profile.activeFormation === 'policja') return m.formation !== 'sg';
    return true;
  });
  const doneMs = filteredMilestones.filter((m) => m.done).length;
  const msPct =
    filteredMilestones.length > 0 ? Math.round((doneMs / filteredMilestones.length) * 100) : 0;

  const upcomingMilestones = filteredMilestones
    .filter((m) => !m.done)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const primarySg = SG_UNITS[profile.primarySgUnit];
  const todayIso = todayIsoDate();
  const streak = calculateStreak(state.studyLog, todayIso);
  const certValidity = state.medicalCertDate
    ? getMedicalCertValidity(state.medicalCertDate, todayIso)
    : null;

  const police = profile.activeFormation === 'policja';
  const dates = ['2027-06-15', '2027-09-29', '2027-12-30'];
  const target = police ? (dates.find((date) => date >= todayIso) ?? dates[2]) : profile.targetPlan;
  const left = daysUntil(target);
  const planA = profile.targetPlan === '2027-03-08';
  const events = state.calendarEvents
    .filter(
      (e) =>
        profile.activeFormation === 'both' ||
        e.formation === 'both' ||
        e.formation === profile.activeFormation,
    )
    .sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')));
  const due = events.filter((e) => e.date === todayIso || (e.date < todayIso && !e.done));
  const later = events.filter((e) => e.date > todayIso && !e.done).slice(0, 3);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(todayIso + 'T12:00Z');
    date.setUTCDate(date.getUTCDate() - 6 + i);
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      day: ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'][date.getUTCDay()],
      value: state.studyLog?.[key] ?? 0,
    };
  });
  const peak = Math.max(1, ...week.map((d) => d.value));
  return (
    <div className="home space-y-5">
      <div className="intro">
        <h1>Dzisiaj</h1>
        <span>
          <Flame size={18} />
          {streak.current} {streak.current === 1 ? 'dzień' : 'dni'} z rzędu
        </span>
      </div>
      <section className="hero">
        <Frontier />
        <div className="goal">
          <small>{police ? 'Policja · KSP' : 'Straż Graniczna · ' + primarySg.code}</small>
          <div className="count">
            {left < 0 ? (
              'Po terminie'
            ) : left === 0 ? (
              'Dziś'
            ) : (
              <>
                <strong>{left}</strong> {left === 1 ? 'dzień' : 'dni'} do naboru
              </>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CalendarClock size={17} />
            {formatDatePl(target)}
          </div>
          {!police && (
            <button onClick={() => onSwitchPlan(planA ? '2027-06-28' : '2027-03-08')}>
              {planA ? 'Plan A' : 'Plan B'} · Zmień na {planA ? 'B' : 'A'} <ArrowRight size={14} />
            </button>
          )}
        </div>
      </section>
      <div className="pairs">
        <section className="card panel">
          <div className="line">
            <h2>Plan na dziś</h2>
            <button onClick={() => onNavigate('calendar')}>
              Kalendarz <ArrowRight size={15} />
            </button>
          </div>
          {due.map((e) => (
            <button
              key={e.id}
              className="task"
              aria-pressed={e.done}
              onClick={() => onToggleEvent(e.id)}
            >
              {e.done ? <CheckCircle2 /> : <Circle />}
              <span>
                {e.title}
                <small>
                  {e.date < todayIso ? 'Zaległe · ' + formatShortDatePl(e.date) : e.time}
                </small>
              </span>
            </button>
          ))}
          {!due.length && (
            <p className="text-sm text-secondary mb-2">
              Masz wolny dzień w kalendarzu. Wybierz aktywność.
            </p>
          )}
          <button className="task" onClick={onStartQuickSession}>
            <i>
              <Zap />
            </i>
            <span>
              Szybka powtórka<small>10 pytań · 5 minut</small>
            </span>
            <ArrowRight />
          </button>
          <button className="task" onClick={() => onNavigate('knowledge')}>
            <i className="blue">
              <BookOpen />
            </i>
            <span>
              Test wiedzy<small>Symulacja egzaminu</small>
            </span>
            <ArrowRight />
          </button>
          <button className="task" onClick={onTrain}>
            <i className="orange">
              <Dumbbell />
            </i>
            <span>
              Trening sprawnościowy<small>Plan treningowy</small>
            </span>
            <ArrowRight />
          </button>
        </section>
        <section className="card panel">
          <div className="line">
            <h2>Aktywność</h2>
            <span className="text-xs text-muted">Ostatnie 7 dni</span>
          </div>
          <strong className="text-3xl">{week.reduce((s, d) => s + d.value, 0)}</strong>{' '}
          <span className="text-sm text-secondary">· liczba pytań</span>
          <div className="chart">
            {week.map((d) => (
              <div key={d.key} title={d.key + ' · ' + d.value}>
                <span>{d.value}</span>
                <div>
                  <b style={{ height: (100 * d.value) / peak + '%' }} />
                </div>
                {d.day}
              </div>
            ))}
          </div>
        </section>
      </div>
      <h2>Twoja gotowość</h2>
      {/* Readiness KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => onNavigate('guides')}
          className="card p-3.5 sm:p-4 text-left hover:border-sg-600 transition cursor-pointer flex flex-col justify-between min-w-0"
        >
          <div>
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-muted mb-1.5 sm:mb-2">
              <span className="leading-tight">Dokumenty</span>
              <FileCheck2 className="w-4 h-4 text-sg-600 shrink-0" />
            </div>
            <div className="font-mono text-xl sm:text-2xl font-bold">{docProgress.percent}%</div>
            <div className="text-[11px] sm:text-xs text-secondary mt-1 leading-snug">
              {docProgress.done} / {docProgress.total} gotowe
              {docProgress.inProgress > 0 ? ` (${docProgress.inProgress} w toku)` : ''}
            </div>
          </div>
          <div className="h-1.5 rounded-full surface-muted mt-2.5 sm:mt-3 overflow-hidden">
            <div
              className="h-full bg-sg-600 rounded-full transition-all"
              style={{ width: `${docProgress.percent}%` }}
            />
          </div>
        </button>

        <button
          onClick={() => onNavigate('knowledge')}
          className="card p-3.5 sm:p-4 text-left hover:border-sg-600 transition cursor-pointer flex flex-col justify-between min-w-0"
        >
          <div>
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-muted mb-1.5 sm:mb-2">
              <span className="leading-tight">Test wiedzy</span>
              <BookOpen className="w-4 h-4 text-sg-600 shrink-0" />
            </div>
            <div className="font-mono text-xl sm:text-2xl font-bold">
              {avgQuizPct !== null ? `${avgQuizPct}%` : '—'}
            </div>
            <div className="text-[11px] sm:text-xs text-secondary mt-1 leading-snug">
              {relevantAttempts.length > 0
                ? `Prób: ${relevantAttempts.length} (SG: ≥60%)`
                : 'Zrób pierwszy test'}
            </div>
          </div>
          <div className="h-1.5 rounded-full surface-muted mt-2.5 sm:mt-3 overflow-hidden">
            <div
              className="h-full bg-sg-600 rounded-full transition-all"
              style={{ width: `${avgQuizPct ?? 0}%` }}
            />
          </div>
        </button>

        <button
          onClick={() => onNavigate('fitness')}
          className="card p-3.5 sm:p-4 text-left hover:border-sg-600 transition cursor-pointer flex flex-col justify-between min-w-0"
        >
          <div>
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-muted mb-1.5 sm:mb-2">
              <span className="leading-tight">Sprawność</span>
              <Dumbbell className="w-4 h-4 text-sg-600 shrink-0" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-xl sm:text-2xl font-bold">
                {police ? polScore.totalPoints + '/60' : sgScore.totalGrades + '/30'}
              </span>
              <span className="text-[11px] font-semibold text-muted">{police ? 'KSP' : 'SG'}</span>
            </div>
            <div className="text-[11px] sm:text-xs text-secondary mt-1 leading-snug">
              {police
                ? polScore.passed
                  ? 'Zdany'
                  : 'Min. 32 pkt i 4 próby'
                : sgScore.passed
                  ? `Zdany (${sgScore.recruitmentPoints} pkt)`
                  : 'Min. 15 pkt'}
              {profile.activeFormation === 'both' && ' · KSP: ' + polScore.totalPoints + '/60'}
            </div>
          </div>
          <div className="h-1.5 rounded-full surface-muted mt-2.5 sm:mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                (police ? polScore : sgScore).passed ? 'bg-sg-600' : 'bg-amber-500'
              }`}
              style={{
                width: `${Math.min(100, Math.round((police ? polScore.totalPoints / 60 : sgScore.totalGrades / 30) * 100))}%`,
              }}
            />
          </div>
        </button>

        <button
          onClick={() => onNavigate('timeline')}
          className="card p-3.5 sm:p-4 text-left hover:border-sg-600 transition cursor-pointer flex flex-col justify-between min-w-0"
        >
          <div>
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-muted mb-1.5 sm:mb-2">
              <span className="leading-tight">Terminarz</span>
              <CalendarClock className="w-4 h-4 text-pol-800 dark:text-pol-100 shrink-0" />
            </div>
            <div className="font-mono text-xl sm:text-2xl font-bold">{msPct}%</div>
            <div className="text-[11px] sm:text-xs text-secondary mt-1 leading-snug">
              {doneMs} / {filteredMilestones.length} kroków
            </div>
          </div>
          <div className="h-1.5 rounded-full surface-muted mt-2.5 sm:mt-3 overflow-hidden">
            <div
              className="h-full bg-pol-800 rounded-full transition-all"
              style={{ width: `${msPct}%` }}
            />
          </div>
        </button>
      </section>

      {/* Main Split: Next Steps + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <section className="card p-4 sm:p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
            <h2 className="font-bold text-base">Najbliższe kroki</h2>
            <button
              onClick={() => onNavigate('timeline')}
              className="min-h-[40px] px-1 text-xs font-semibold text-sg-700 dark:text-sg-500 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              Cały terminarz <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {rescheduleNotice && (
            <div className="mb-3 p-3 rounded-xl bg-sg-50 dark:bg-sg-800/30 border border-sg-500/35 text-xs flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-semibold text-sg-800 dark:text-sg-100">
                  Automatycznie przełożono {rescheduleNotice.changedCount} zaległych terminów.
                </span>
                {rescheduleNotice.suggestPlanB && (
                  <span className="text-secondary">
                    {' '}
                    Mało czasu przed 8 marca — rozważ Plan B (28 czerwca).
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {rescheduleNotice.suggestPlanB && (
                  <button
                    onClick={onShiftToPlanB}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-600 text-white font-semibold cursor-pointer"
                  >
                    Plan B
                  </button>
                )}
                <button
                  onClick={onUndoReschedule}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-subtle font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Cofnij
                </button>
              </div>
            </div>
          )}
          {upcomingMilestones.length === 0 ? (
            <div className="text-sm text-secondary py-6 text-center">
              Wszystkie kamienie milowe w tym widoku są ukończone!
            </div>
          ) : (
            <ul className="divide-y divide-[var(--surface-border)]">
              {upcomingMilestones.map((m) => {
                const left = daysUntil(m.date);
                return (
                  <li key={m.id} className="py-2.5 sm:py-3 flex items-start gap-1.5 sm:gap-2">
                    <button
                      onClick={() => onToggleMilestone(m.id)}
                      className="min-w-[44px] min-h-[44px] -ml-2 -my-1.5 flex items-center justify-center text-muted hover:text-sg-600 cursor-pointer shrink-0"
                      aria-label={`Oznacz jako wykonane: ${m.title}`}
                    >
                      {m.done ? (
                        <CheckCircle2 className="w-5 h-5 text-sg-600" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="font-medium text-sm leading-snug">{m.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                            m.formation === 'policja'
                              ? 'bg-pol-100 text-pol-800 dark:bg-pol-800/30 dark:text-pol-100'
                              : 'bg-sg-100 text-sg-800 dark:bg-sg-600/30 dark:text-sg-100'
                          }`}
                        >
                          {m.formation === 'policja' ? 'KSP' : 'SG'}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-0.5 line-clamp-1">{m.description}</p>
                    </div>
                    <div className="text-right shrink-0 pt-0.5">
                      <div className="text-xs font-semibold font-mono">
                        {formatShortDatePl(m.date)}
                      </div>
                      <div
                        className={`text-[11px] font-mono ${
                          left < 0
                            ? 'text-red-600'
                            : left <= 7
                              ? 'text-amber-600 font-semibold'
                              : 'text-muted'
                        }`}
                      >
                        {left < 0
                          ? `${Math.abs(left)} d temu`
                          : left === 0
                            ? 'dziś'
                            : `za ${left} d`}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card p-4 sm:p-5 space-y-2.5 sm:space-y-3">
          <h2>Nadchodzące terminy</h2>
          {later.map((e) => (
            <button key={e.id} className="task" onClick={() => onNavigate('calendar')}>
              <span>
                {e.title}
                <small>{formatDatePl(e.date)}</small>
              </span>
            </button>
          ))}
          {dates.map((date) => (
            <div key={date} className="text-xs text-secondary">
              KSP · {formatDatePl(date)} ·{' '}
              {daysUntil(date) < 0 ? 'po terminie' : daysUntil(date) + ' dni'}
            </div>
          ))}
          <div className="pt-3 border-t border-subtle text-xs text-muted space-y-1">
            <div className="font-semibold text-[var(--text-primary)]">Szybki kontakt</div>
            <div>
              NwOSG: <span className="font-mono">22 513 22 22</span>
            </div>
            <div>
              MOSG: <span className="font-mono">58 524 24 24</span>
            </div>
            <div>
              POSG: <span className="font-mono">85 714 55 33</span>
            </div>
            <div>
              KSP: <span className="font-mono">47 72 324 56</span>
            </div>
          </div>
        </section>
      </div>
      {/* 30-day SG TSF medical certificate alert */}
      {certValidity && (
        <button
          onClick={() => onNavigate('guides')}
          className={`w-full text-left rounded-xl border px-3.5 sm:px-4 py-3 flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm cursor-pointer transition ${
            certValidity.status === 'expired'
              ? 'border-red-500/50 bg-red-100/70 dark:bg-red-900/25 text-red-900 dark:text-red-200'
              : certValidity.status === 'warning'
                ? 'border-amber-500/50 bg-amber-100/70 dark:bg-amber-500/15'
                : 'border-sg-500/40 bg-sg-50 dark:bg-sg-800/25'
          }`}
        >
          <Stethoscope className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="min-w-0">
            <strong className="font-semibold">
              Zaświadczenie lekarskie na TSF SG:{' '}
              {certValidity.status === 'expired'
                ? `WYGASŁO (${Math.abs(certValidity.daysLeft)} d temu)`
                : certValidity.status === 'warning'
                  ? `kończy się za ${certValidity.daysLeft} d!`
                  : `ważne jeszcze ${certValidity.daysLeft} d`}
            </strong>{' '}
            <span className="text-secondary">
              (ważność 30 dni od {state.medicalCertDate}, do {certValidity.validUntil}) — kliknij,
              aby otworzyć Dzień egzaminu & ABO.
            </span>
          </div>
        </button>
      )}

      {/* Alert about 2027 SG limits */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-100/60 dark:bg-amber-500/12 px-3.5 sm:px-4 py-3 flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <strong className="font-semibold">Uwaga na limit 2027 w SG:</strong>{' '}
          <span className="text-secondary">
            Decyzja nr 280 KGSG z 23.12.2026 r. przewiduje 500 miejsc w kraju (NwOSG: do 70, POSG:
            do 77 z kontraktową). Zadzwoń do <strong>NwOSG ({primarySg.phone})</strong> i sprawdź
            realny termin wcielenia — a równolegle rozważ złożenie papierów do <strong>KSP</strong>{' '}
            (nabór ciągły, min. 2 800 miejsc w kraju).
          </span>
        </div>
      </div>
    </div>
  );
}
