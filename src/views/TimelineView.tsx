import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  Circle,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { daysUntil, formatDatePl } from '../lib/scheduleGenerator';
import type { AppState, EventCategory, MilestoneItem } from '../types/app';

interface TimelineViewProps {
  state: AppState;
  onToggleMilestone: (id: string) => void;
  onAddMilestone: (m: MilestoneItem) => void;
  onDeleteMilestone: (id: string) => void;
  onUpdateMilestoneDate: (id: string, date: string) => void;
  onShiftToPlanB: () => void;
  rescheduleNotice: { changedCount: number; suggestPlanB: boolean } | null;
  onUndoReschedule: () => void;
}

const CAT_LABELS: Record<EventCategory, string> = {
  dokumenty: 'Dokumenty',
  wiedza: 'Wiedza',
  sprawnosc: 'Sprawność',
  formalnosci: 'Formalności',
  rekrutacja: 'Rekrutacja',
};

export function TimelineView({
  state,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onUpdateMilestoneDate,
  onShiftToPlanB,
  rescheduleNotice,
  onUndoReschedule,
}: TimelineViewProps) {
  const [planFilter, setPlanFilter] = useState<'all' | '2027-03-08' | '2027-06-28' | 'policja'>('all');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    title: '',
    date: '2027-02-01',
    description: '',
    category: 'formalnosci' as EventCategory,
    formation: 'sg' as 'sg' | 'policja' | 'both',
    plan: '2027-03-08' as '2027-03-08' | '2027-06-28' | 'policja',
  });

  const filtered = useMemo(() => {
    return [...state.milestones]
      .filter((m) => (planFilter === 'all' ? true : m.plan === planFilter))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [state.milestones, planFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onAddMilestone({
      id: `ms-custom-${Date.now()}`,
      plan: form.plan,
      formation: form.formation,
      date: form.date,
      title: form.title.trim(),
      description: form.description.trim() || 'Własny kamień milowy.',
      category: form.category,
      priority: 'medium',
      done: false,
      phase: 'Własne terminy',
    });
    setForm({ ...form, title: '', description: '' });
    setShowNew(false);
  };

  const unfinishedPlanACount = state.milestones.filter((m) => m.plan === '2027-03-08' && !m.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Terminarz</h1>
          <p className="text-sm text-secondary mt-1">
            Plan A: <strong>8 marca 2027</strong> · Plan B: <strong>28 czerwca 2027</strong> · KSP:{' '}
            <strong>15 cze / 29 wrz / 30 gru</strong>
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto">
          {unfinishedPlanACount > 0 && (
            <button
              onClick={onShiftToPlanB}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-amber-500/50 text-amber-600 dark:text-amber-500 text-xs font-semibold hover:bg-amber-100/50 cursor-pointer"
              title="Przesuwa niezrealizowane zadania z Planu A na horyzont 28 czerwca 2027"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" /> Przenieś na Plan B ({unfinishedPlanACount})
            </button>
          )}
          <button
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-sg-800 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" /> Dodaj termin
          </button>
        </div>
      </div>

      {rescheduleNotice && (
        <div className="p-3.5 rounded-xl bg-sg-50 dark:bg-sg-800/30 border border-sg-500/35 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="font-semibold text-sg-800 dark:text-sg-100">
              Automatycznie przełożono {rescheduleNotice.changedCount} zaległych terminów
            </span>{' '}
            <span className="text-secondary">
              (równomiernie do daty celu, weekendy pominięte dla dokumentów i formalności).
            </span>
            {rescheduleNotice.suggestPlanB && (
              <span className="block mt-1 font-medium text-amber-600 dark:text-amber-500">
                Mało czasu przed 8 marca — rozważ przeniesienie na Plan B (28 czerwca).
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {rescheduleNotice.suggestPlanB && (
              <button
                onClick={onShiftToPlanB}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
              >
                Przenieś na Plan B
              </button>
            )}
            <button
              onClick={onUndoReschedule}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Cofnij
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto max-w-full no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: 'Wszystkie' },
            { id: '2027-03-08', label: 'SG Plan A (8 mar)' },
            { id: '2027-06-28', label: 'SG Plan B (28 cze)' },
            { id: 'policja', label: 'Policja (KSP)' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            onClick={() => setPlanFilter(f.id)}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              planFilter === f.id ? 'bg-sg-800 text-white' : 'surface-muted text-secondary'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Add form */}
      {showNew && (
        <form onSubmit={handleAdd} className="card p-4 sm:p-5 space-y-3">
          <h2 className="font-bold text-sm">Nowy termin / kamień milowy</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Nazwa wydarzenia / zadania"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-transparent text-sm"
            />
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-transparent text-sm font-mono"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
              className="px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              {(Object.keys(CAT_LABELS) as EventCategory[]).map((k) => (
                <option key={k} value={k}>
                  {CAT_LABELS[k]}
                </option>
              ))}
            </select>
            <select
              value={form.formation}
              onChange={(e) => setForm({ ...form, formation: e.target.value as 'sg' | 'policja' | 'both' })}
              className="px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              <option value="sg">Straż Graniczna</option>
              <option value="policja">Policja (KSP)</option>
              <option value="both">Wspólne</option>
            </select>
            <select
              value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value as '2027-03-08' | '2027-06-28' | 'policja' })}
              className="px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              <option value="2027-03-08">Plan A (8 mar)</option>
              <option value="2027-06-28">Plan B (28 cze)</option>
              <option value="policja">Policja (KSP)</option>
            </select>
            <input
              type="text"
              placeholder="Opis / notatka"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-2 px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-transparent text-sm"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-xl bg-sg-800 text-white text-xs font-semibold cursor-pointer"
            >
              Zapisz termin
            </button>
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-xl border border-subtle text-xs font-semibold cursor-pointer"
            >
              Anuluj
            </button>
          </div>
        </form>
      )}

      {/* Timeline List */}
      <div className="space-y-3">
        {filtered.map((m) => {
          const left = daysUntil(m.date);
          const isTarget = m.category === 'rekrutacja';
          return (
            <div
              key={m.id}
              className={`card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-start gap-3 ${
                isTarget ? 'border-l-4 border-l-amber-500' : ''
              } ${m.done ? 'opacity-70' : ''}`}
            >
              <div className="flex items-start gap-2.5 sm:gap-3 flex-1 min-w-0">
                <button
                  onClick={() => onToggleMilestone(m.id)}
                  className="-m-1.5 p-1.5 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-muted hover:text-sg-600 cursor-pointer shrink-0"
                  aria-label={m.done ? 'Oznacz jako nieukończony' : 'Oznacz jako ukończony'}
                >
                  {m.done ? (
                    <CheckCircle2 className="w-5 h-5 text-sg-600" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-semibold text-sm break-words ${m.done ? 'line-through' : ''}`}>
                      {m.title}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                        m.formation === 'policja'
                          ? 'bg-pol-100 text-pol-800 dark:bg-pol-800/35 dark:text-pol-100'
                          : 'bg-sg-100 text-sg-800 dark:bg-sg-600/35 dark:text-sg-100'
                      }`}
                    >
                      {m.formation === 'policja' ? 'KSP' : 'SG'}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full surface-muted text-muted font-medium shrink-0">
                      {CAT_LABELS[m.category]}
                    </span>
                  </div>
                  <p className="text-xs text-secondary break-words">{m.description}</p>
                  <div className="text-[11px] text-muted">{formatDatePl(m.date)} · {m.phase}</div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-subtle">
                <div className="flex items-center gap-2.5 sm:block sm:text-right min-w-0">
                  <input
                    type="date"
                    value={m.date}
                    onChange={(e) => onUpdateMilestoneDate(m.id, e.target.value)}
                    className="px-2.5 py-1.5 min-h-[40px] rounded-lg border border-subtle bg-transparent text-xs font-mono max-w-full"
                  />
                  <div
                    className={`text-[11px] font-mono sm:mt-0.5 whitespace-nowrap ${
                      m.done
                        ? 'text-sg-600'
                        : left < 0
                          ? 'text-red-600'
                          : left <= 7
                            ? 'text-amber-600 font-semibold'
                            : 'text-muted'
                    }`}
                  >
                    {m.done ? 'ukończono' : left < 0 ? `${Math.abs(left)} d temu` : left === 0 ? 'dziś' : `za ${left} dni`}
                  </div>
                </div>
                <button
                  onClick={() => onDeleteMilestone(m.id)}
                  className="text-muted hover:text-red-600 cursor-pointer min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--surface-muted)] shrink-0"
                  aria-label="Usuń termin"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
