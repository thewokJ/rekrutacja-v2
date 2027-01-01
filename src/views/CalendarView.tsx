import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { OFFICIAL_DATES_2027 } from '../data/units';
import { downloadIcsFile } from '../lib/icsExport';
import { addDaysIso, formatDatePl, todayIsoDate } from '../lib/scheduleGenerator';
import type { AppState, CalendarEvent, EventCategory } from '../types/app';

interface CalendarViewProps {
  state: AppState;
  onAddEvent: (ev: CalendarEvent) => void;
  onToggleEvent: (id: string) => void;
  onDeleteEvent: (id: string) => void;
  onGenerateWeeklyPlan: (weekStartMondayIso: string) => number;
}

function getWeekMondayIso(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const diffToMon = (dt.getUTCDay() + 6) % 7;
  return addDaysIso(dateIso, -diffToMon);
}

const MONTH_NAMES = [
  'Styczeń',
  'Luty',
  'Marzec',
  'Kwiecień',
  'Maj',
  'Czerwiec',
  'Lipiec',
  'Sierpień',
  'Wrzesień',
  'Październik',
  'Listopad',
  'Grudzień',
];
const DAY_NAMES = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz'];

const CATEGORY_DOT: Record<EventCategory, string> = {
  dokumenty: 'bg-emerald-600',
  wiedza: 'bg-sky-600',
  sprawnosc: 'bg-orange-500',
  formalnosci: 'bg-violet-600',
  rekrutacja: 'bg-amber-500',
};

const CATEGORY_LABELS: Record<EventCategory, string> = {
  dokumenty: 'Dokumenty',
  wiedza: 'Wiedza',
  sprawnosc: 'Sprawność',
  formalnosci: 'Formalności',
  rekrutacja: 'Rekrutacja',
};

export function CalendarView({
  state,
  onAddEvent,
  onToggleEvent,
  onDeleteEvent,
  onGenerateWeeklyPlan,
}: CalendarViewProps) {
  const today = todayIsoDate();
  const [viewYear, setViewYear] = useState(2027);
  const [viewMonth, setViewMonth] = useState(0); // 0 = Jan 2027
  const [selectedDate, setSelectedDate] = useState<string>(today.startsWith('2027') ? today : '2027-01-04');
  const [mode, setMode] = useState<'month' | 'agenda'>('month');
  const [genNotice, setGenNotice] = useState('');

  const [newEv, setNewEv] = useState({
    title: '',
    time: '',
    category: 'sprawnosc' as EventCategory,
    formation: 'sg' as 'sg' | 'policja' | 'both',
    description: '',
  });

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const ev of state.calendarEvents) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [state.calendarEvents]);

  const officialByDate = useMemo(() => {
    const map: Record<string, typeof OFFICIAL_DATES_2027> = {};
    for (const d of OFFICIAL_DATES_2027) {
      if (!map[d.date]) map[d.date] = [];
      map[d.date].push(d);
    }
    return map;
  }, []);

  const gridCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startWeekday = (firstDay.getUTCDay() + 6) % 7; // Mon = 0
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    const cells: { dateIso: string | null; dayNum: number | null }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ dateIso: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ dateIso, dayNum: d });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ dateIso: null, dayNum: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedEvents = eventsByDate[selectedDate] ?? [];
  const selectedOfficial = officialByDate[selectedDate] ?? [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEv.title.trim()) return;
    onAddEvent({
      id: `ev-${Date.now()}`,
      date: selectedDate,
      time: newEv.time || undefined,
      durationMin: 60,
      title: newEv.title.trim(),
      description: newEv.description.trim() || undefined,
      category: newEv.category,
      formation: newEv.formation,
      done: false,
    });
    setNewEv({ ...newEv, title: '', time: '', description: '' });
  };

  const agendaEvents = useMemo(
    () =>
      [...state.calendarEvents]
        .filter((e) => e.date >= `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`)
        .sort((a, b) => `${a.date} ${a.time ?? ''}`.localeCompare(`${b.date} ${b.time ?? ''}`))
        .slice(0, 40),
    [state.calendarEvents, viewYear, viewMonth]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kalendarz 2027</h1>
          <p className="text-sm text-secondary mt-1">
            Wybierz dzień, aby dodać trening, naukę lub termin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="sections">
            <button
              aria-pressed={mode==="month"}
              onClick={() => setMode('month')}
              className={`px-3 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                mode === 'month' ? 'bg-[var(--surface-card)] shadow-xs' : 'text-secondary'
              }`}
            >
              Miesiąc
            </button>
            <button
              aria-pressed={mode==="agenda"}
              onClick={() => setMode('agenda')}
              className={`px-3 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                mode === 'agenda' ? 'bg-[var(--surface-card)] shadow-xs' : 'text-secondary'
              }`}
            >
              Agenda
            </button>
          </div>
          <button
            onClick={() => {
              const monday = getWeekMondayIso(selectedDate);
              const added = onGenerateWeeklyPlan(monday);
              setGenNotice(
                added > 0
                  ? `Dodano ${added} bloków treningu i nauki na tydzień od ${monday}.`
                  : `Tydzień od ${monday} ma już wygenerowane bloki.`
              );
              setTimeout(() => setGenNotice(''), 4000);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" /> Wygeneruj tydzień
          </button>
          <button
            onClick={() => downloadIcsFile(state.calendarEvents)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-sg-800 hover:bg-sg-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" /> Eksport .ics z przypomnieniami
          </button>
        </div>
      </div>

      {genNotice && (
        <div className="p-3 rounded-xl bg-sg-50 dark:bg-sg-800/30 border border-sg-500/35 text-xs font-medium text-sg-800 dark:text-sg-100">
          {genNotice}
        </div>
      )}

      {/* Quick jump to key 2027 dates */}
      <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto max-w-full no-scrollbar pb-1">
        {OFFICIAL_DATES_2027.map((d) => {
          const [, mm] = d.date.split('-').map(Number);
          return (
            <button
              key={d.date}
              onClick={() => {
                setViewYear(2027);
                setViewMonth(mm - 1);
                setSelectedDate(d.date);
                setMode('month');
              }}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-[11px] font-semibold cursor-pointer border transition whitespace-nowrap shrink-0 ${
                d.formation === 'policja'
                  ? 'border-pol-800/30 bg-pol-50 text-pol-800 dark:bg-pol-800/25 dark:text-pol-100'
                  : 'border-amber-500/40 bg-amber-100/70 text-amber-600 dark:bg-amber-500/15 dark:text-amber-500'
              }`}
            >
              {d.date.slice(5)} · {d.label.replace(' — ', ' ')}
            </button>
          );
        })}
      </div>

      {mode === 'month' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Month Grid */}
          <div className="lg:col-span-2 card p-3 sm:p-5">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <button
                onClick={prevMonth}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
                aria-label="Poprzedni miesiąc"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="font-bold text-base">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </h2>
              <button
                onClick={nextMonth}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
                aria-label="Następny miesiąc"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-center text-[11px] font-semibold text-muted mb-1.5 sm:mb-2">
              {DAY_NAMES.map((dn) => (
                <div key={dn} className="py-1">
                  {dn}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
              {gridCells.map((cell, idx) => {
                if (!cell.dateIso || !cell.dayNum) {
                  return <div key={idx} className="min-h-[48px] h-12 sm:h-20 rounded-lg surface-muted opacity-30" />;
                }
                const evs = eventsByDate[cell.dateIso] ?? [];
                const off = officialByDate[cell.dateIso] ?? [];
                const isSelected = cell.dateIso === selectedDate;
                const isToday = cell.dateIso === today;

                return (
                  <button
                    key={cell.dateIso}
                    onClick={() => setSelectedDate(cell.dateIso!)}
                    className={`min-h-[48px] h-12 sm:h-20 p-1 sm:p-1.5 rounded-lg sm:rounded-xl border flex flex-col items-center sm:items-stretch justify-between transition cursor-pointer ${
                      isSelected
                        ? 'border-sg-700 bg-sg-50 dark:bg-sg-800/35 ring-1 ring-sg-600'
                        : off.length > 0
                          ? 'border-amber-500/60 bg-amber-100/40 dark:bg-amber-500/12'
                          : 'border-subtle hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <div className="flex items-center justify-center sm:justify-between w-full gap-0.5">
                      <span
                        className={`text-xs font-mono font-semibold ${
                          isToday
                            ? 'bg-sg-800 text-white w-5 h-5 rounded-full flex items-center justify-center'
                            : ''
                        }`}
                      >
                        {cell.dayNum}
                      </span>
                      {off.length > 0 && (
                        <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-500 shrink-0" title={off[0].label} />
                      )}
                    </div>

                    <div className="flex flex-wrap justify-center sm:justify-start gap-0.5 sm:gap-1 min-h-[6px]">
                      {evs.slice(0, 4).map((ev) => (
                        <span
                          key={ev.id}
                          className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                            ev.done ? 'opacity-35' : ''
                          } ${CATEGORY_DOT[ev.category]}`}
                          title={ev.title}
                        />
                      ))}
                      {evs.length > 4 && (
                        <span className="text-[9px] text-muted font-mono leading-none">+{evs.length - 4}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-4 pt-3 border-t border-subtle text-[11px] text-muted">
              {(Object.keys(CATEGORY_LABELS) as EventCategory[]).map((c) => (
                <span key={c} className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${CATEGORY_DOT[c]}`} />
                  {CATEGORY_LABELS[c]}
                </span>
              ))}
            </div>
          </div>

          {/* Selected Day Panel */}
          <div className="card p-4 sm:p-5 space-y-4 h-fit">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">
                Wybrany dzień
              </div>
              <h3 className="font-bold text-base">{formatDatePl(selectedDate)}</h3>
            </div>

            {selectedOfficial.map((o) => (
              <div
                key={o.label}
                className="p-3 rounded-xl bg-amber-100/70 dark:bg-amber-500/15 border border-amber-500/40 text-xs space-y-0.5"
              >
                <div className="font-bold">{o.label}</div>
                <div className="text-secondary">{o.detail}</div>
              </div>
            ))}

            <div className="space-y-2">
              {selectedEvents.length === 0 ? (
                <p className="text-xs text-muted">Brak wpisów na ten dzień.</p>
              ) : (
                selectedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2.5 sm:p-3 rounded-xl border border-subtle flex items-start gap-2 text-xs"
                  >
                    <button
                      onClick={() => onToggleEvent(ev.id)}
                      className="-m-1.5 p-1.5 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-muted hover:text-sg-600 cursor-pointer shrink-0"
                      aria-label={ev.done ? 'Oznacz jako nieukończone' : 'Oznacz jako ukończone'}
                    >
                      {ev.done ? (
                        <CheckCircle2 className="w-4 h-4 text-sg-600" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0 pt-1">
                      <div className={`font-semibold break-words ${ev.done ? 'line-through opacity-60' : ''}`}>
                        {ev.time ? `${ev.time} · ` : ''}
                        {ev.title}
                      </div>
                      {ev.description && <div className="text-muted mt-0.5 break-words">{ev.description}</div>}
                    </div>
                    {!ev.milestoneId && (
                      <button
                        onClick={() => onDeleteEvent(ev.id)}
                        className="-m-1.5 p-1.5 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-muted hover:text-red-600 cursor-pointer shrink-0"
                        aria-label="Usuń wydarzenie"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAdd} className="pt-3 border-t border-subtle space-y-2.5">
              <div className="text-xs font-bold">Dodaj wpis na ten dzień</div>
              <input
                type="text"
                required
                placeholder="np. Trening: pompki + 1000 m"
                value={newEv.title}
                onChange={(e) => setNewEv({ ...newEv, title: e.target.value })}
                className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-transparent text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={newEv.time}
                  onChange={(e) => setNewEv({ ...newEv, time: e.target.value })}
                  className="px-2.5 py-2 min-h-[44px] rounded-lg border border-subtle bg-transparent text-xs font-mono"
                />
                <select
                  value={newEv.category}
                  onChange={(e) => setNewEv({ ...newEv, category: e.target.value as EventCategory })}
                  className="px-2 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-xs"
                >
                  {(Object.keys(CATEGORY_LABELS) as EventCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-sg-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Dodaj wydarzenie
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="card p-4 sm:p-5 space-y-1">
          <h2 className="font-bold text-sm mb-3">Agenda nadchodzących wydarzeń</h2>
          {agendaEvents.map((ev) => (
            <div key={ev.id} className="py-2.5 border-b border-subtle last:border-0 flex items-center justify-between gap-2 text-sm">
              <div className="flex items-start sm:items-center gap-2.5 flex-1 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 sm:mt-0 ${CATEGORY_DOT[ev.category]}`} />
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 min-w-0 flex-1">
                  <span className="font-mono text-[11px] sm:text-xs text-muted sm:w-24 shrink-0">{ev.date}</span>
                  <span className={`break-words sm:truncate ${ev.done ? 'line-through opacity-60' : 'font-medium'}`}>
                    {ev.time ? `${ev.time} · ` : ''}
                    {ev.title}
                  </span>
                </div>
              </div>
              <button
                onClick={() => onToggleEvent(ev.id)}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-muted hover:text-sg-600 cursor-pointer shrink-0 rounded-lg hover:bg-[var(--surface-muted)]"
                aria-label={ev.done ? 'Oznacz jako nieukończone' : 'Oznacz jako ukończone'}
              >
                {ev.done ? <CheckCircle2 className="w-4 h-4 text-sg-600" /> : <Circle className="w-4 h-4" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
