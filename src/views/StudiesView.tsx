import { useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Circle,
  ExternalLink,
  GraduationCap,
  Info,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  STUDIES_COMPARISON,
  STUDY_PROGRAMS,
  type StudyProgram,
  type StudyProgramId,
} from '../data/studiesData';
import { formatDatePl } from '../lib/scheduleGenerator';

interface StudiesViewProps {
  studiesChecked: Record<string, boolean>;
  onToggleStudyItem: (id: string) => void;
  onAddProgramToCalendar: (program: StudyProgram) => number;
}

type StudiesTab = 'compare' | StudyProgramId;

export function StudiesView({
  studiesChecked,
  onToggleStudyItem,
  onAddProgramToCalendar,
}: StudiesViewProps) {
  const [tab, setTab] = useState<StudiesTab>('compare');
  const [calNotice, setCalNotice] = useState<{ programId: StudyProgramId; text: string } | null>(
    null
  );

  const selectedProgram =
    tab === 'compare' ? null : STUDY_PROGRAMS.find((p) => p.id === tab) ?? null;

  const handleAddToCalendar = (program: StudyProgram) => {
    const added = onAddProgramToCalendar(program);
    setCalNotice({
      programId: program.id,
      text:
        added > 0
          ? `Dodano ${added} terminów do Kalendarza!`
          : 'Wszystkie terminy dla tego kierunku są już w Kalendarzu.',
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            <GraduationCap className="w-4 h-4 text-sg-600 dark:text-sg-500" />
            Uczelnie mundurowe
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Studia — Szczytno i Koszalin</h1>
          <p className="text-sm text-secondary mt-1">
            APwSz Szczytno (wyłącznie oficerskie) · WSSG Koszalin (dzienne i zaoczne)
          </p>
        </div>

        <div className="flex flex-nowrap items-center p-1 rounded-xl surface-muted self-start max-w-full overflow-x-auto no-scrollbar">
          <button
            onClick={() => setTab('compare')}
            className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'compare'
                ? 'bg-[var(--surface-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-secondary hover:text-[var(--text-primary)]'
            }`}
          >
            Porównanie
          </button>
          {STUDY_PROGRAMS.map((p) => (
            <button
              key={p.id}
              onClick={() => setTab(p.id)}
              className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                tab === p.id
                  ? p.formation === 'policja'
                    ? 'bg-pol-800 text-white shadow-xs'
                    : 'bg-sg-800 text-white shadow-xs'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              {p.shortTabLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Info notice */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-100/60 dark:bg-amber-500/12 px-3.5 sm:px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
        <p className="text-secondary">
          <strong className="text-[var(--text-primary)]">Ważne:</strong> harmonogramy na rok akademicki{' '}
          <strong>2027/2028</strong> publikowane są w uchwałach uczelni (BIP) z wyprzedzeniem. Terminy oznaczone jako{' '}
          <strong>orientacyjne</strong> oparto o oficjalny cykl <strong>2026/2027</strong> — zawsze potwierdź je
          bezpośrednio w systemach IRK (`irk.apol.edu.pl`, `irk.wssg.strazgraniczna.pl`).
        </p>
      </div>

      {/* COMPARISON VIEW */}
      {tab === 'compare' && (
        <div className="space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {STUDY_PROGRAMS.map((p) => {
              const checkedCount = p.checklist.filter((c) => studiesChecked[c.id]).length;
              const isPol = p.formation === 'policja';
              return (
                <div
                  key={p.id}
                  className={`card p-4 sm:p-5 space-y-3 border-t-4 ${
                    isPol ? 'border-t-pol-800' : 'border-t-sg-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isPol
                          ? 'text-pol-800 dark:text-pol-100'
                          : 'text-sg-700 dark:text-sg-500'
                      }`}
                    >
                      {isPol ? 'Policja · Oficerskie' : p.id === 'wssg-dzienne' ? 'SG · Dzienne' : 'SG · Zaoczne'}
                    </span>
                    <span className="text-[11px] font-mono text-muted">{p.city}</span>
                  </div>
                  <h2 className="font-bold text-base leading-snug">{p.title}</h2>
                  <p className="text-xs text-secondary">{p.summary}</p>
                  <div className="text-xs space-y-1 pt-2 border-t border-subtle">
                    <div>
                      <span className="text-muted">Czas: </span>
                      <span className="font-medium">{p.duration}</span>
                    </div>
                    <div>
                      <span className="text-muted">Efekt: </span>
                      <span className="font-medium">{p.degreeAndRank}</span>
                    </div>
                    <div>
                      <span className="text-muted">Checklista: </span>
                      <span className="font-mono font-semibold">
                        {checkedCount}/{p.checklist.length}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setTab(p.id)}
                    className={`w-full min-h-[44px] rounded-xl text-xs font-semibold text-white cursor-pointer transition ${
                      isPol ? 'bg-pol-800 hover:bg-pol-700' : 'bg-sg-800 hover:bg-sg-700'
                    }`}
                  >
                    Zobacz terminy i wymagania
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile comparison cards */}
          <div className="md:hidden space-y-3">
            {STUDIES_COMPARISON.map((row) => (
              <div key={row.aspect} className="card p-4 space-y-2.5 text-xs">
                <div className="font-bold text-sm">{row.aspect}</div>
                <div className="p-2.5 rounded-lg bg-pol-50 dark:bg-pol-800/20 space-y-0.5">
                  <div className="font-bold text-pol-800 dark:text-pol-100">APwSz · Oficerskie</div>
                  <div className="text-secondary">{row.apwsz}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-sg-50 dark:bg-sg-800/25 space-y-0.5">
                  <div className="font-bold text-sg-800 dark:text-sg-100">WSSG · Dzienne</div>
                  <div className="text-secondary">{row.wssgDay}</div>
                </div>
                <div className="p-2.5 rounded-lg surface-muted space-y-0.5">
                  <div className="font-bold">WSSG · Zaoczne</div>
                  <div className="text-secondary">{row.wssgExt}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop comparison table */}
          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-subtle surface-muted text-left">
                  <th className="p-3.5 text-xs font-semibold uppercase tracking-wider text-muted w-1/5">
                    Kryterium
                  </th>
                  <th className="p-3.5 font-bold text-pol-800 dark:text-pol-100 w-[26.6%]">
                    APwSz · Oficerskie
                  </th>
                  <th className="p-3.5 font-bold text-sg-800 dark:text-sg-100 w-[26.6%]">
                    WSSG · Dzienne
                  </th>
                  <th className="p-3.5 font-bold w-[26.6%]">
                    WSSG · Zaoczne
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--surface-border)]">
                {STUDIES_COMPARISON.map((row) => (
                  <tr key={row.aspect}>
                    <td className="p-3.5 font-semibold text-xs">{row.aspect}</td>
                    <td className="p-3.5 text-xs text-secondary">{row.apwsz}</td>
                    <td className="p-3.5 text-xs text-secondary">{row.wssgDay}</td>
                    <td className="p-3.5 text-xs text-secondary">{row.wssgExt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INDIVIDUAL PROGRAM VIEW */}
      {selectedProgram && (
        <div className="space-y-5">
          {/* Hero */}
          <section
            className={`rounded-2xl text-white p-5 sm:p-6 space-y-3 ${
              selectedProgram.formation === 'policja' ? 'bg-pol-800' : 'bg-sg-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
                {selectedProgram.school} · {selectedProgram.modeLabel}
              </span>
              <span className="text-[11px] text-white/80">{selectedProgram.referenceCycle}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{selectedProgram.title}</h2>
            <p className="text-xs sm:text-sm text-white/90 max-w-3xl">{selectedProgram.summary}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 text-xs">
              <div className="rounded-xl bg-white/12 p-3">
                <div className="text-white/75 text-[10px] uppercase tracking-wider">Czas trwania</div>
                <div className="font-semibold mt-0.5">{selectedProgram.duration}</div>
              </div>
              <div className="rounded-xl bg-white/12 p-3">
                <div className="text-white/75 text-[10px] uppercase tracking-wider">Tytuł i stopień</div>
                <div className="font-semibold mt-0.5">{selectedProgram.degreeAndRank}</div>
              </div>
              <div className="rounded-xl bg-white/12 p-3">
                <div className="text-white/75 text-[10px] uppercase tracking-wider">Limit miejsc</div>
                <div className="font-semibold mt-0.5">{selectedProgram.limitLabel}</div>
              </div>
              <div className="rounded-xl bg-white/12 p-3">
                <div className="text-white/75 text-[10px] uppercase tracking-wider">Opłata rekrutacyjna</div>
                <div className="font-semibold mt-0.5">{selectedProgram.feeLabel}</div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* Harmonogram */}
            <section className="card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-base">Harmonogram i terminy</h3>
                <button
                  onClick={() => handleAddToCalendar(selectedProgram)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sg-800 hover:bg-sg-700 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  <CalendarPlus className="w-3.5 h-3.5" /> Dodaj do kalendarza
                </button>
              </div>
              {calNotice && calNotice.programId === selectedProgram.id && (
                <div className="text-xs font-semibold px-3 py-2 rounded-lg bg-sg-50 dark:bg-sg-800/30 border border-sg-500/35 text-sg-800 dark:text-sg-100">
                  {calNotice.text}
                </div>
              )}
              <ol className="space-y-3">
                {selectedProgram.timeline.map((t) => (
                  <li key={t.id} className="p-3 rounded-xl surface-muted space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold">{formatDatePl(t.date)}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-500">
                        {t.isTentative ? 'Orientacyjny (wzorzec 2026/27)' : 'Oficjalny'}
                      </span>
                    </div>
                    <div className="text-sm font-semibold">{t.title}</div>
                    <div className="text-[11px] text-muted">{t.dateLabel}</div>
                    <p className="text-xs text-secondary">{t.note}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Wymagania + Matura */}
            <section className="card p-4 sm:p-5 space-y-4">
              <div>
                <h3 className="font-bold text-base">Wymagania rekrutacyjne</h3>
                <p className="text-xs text-muted mt-1">{selectedProgram.whoCanApply}</p>
              </div>
              <ul className="list-disc list-inside text-xs sm:text-sm text-secondary space-y-2">
                {selectedProgram.requirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>

              {selectedProgram.maturaCriteria && (
                <div className="p-3.5 rounded-xl bg-pol-50 dark:bg-pol-800/20 border border-pol-800/20 space-y-2 text-xs">
                  <div className="font-bold text-pol-800 dark:text-pol-100">
                    Przedmioty maturalne w konkursie świadectw
                  </div>
                  <div>
                    <span className="font-semibold">Obowiązkowe:</span>{' '}
                    <span className="text-secondary">
                      {selectedProgram.maturaCriteria.mandatory.join(', ')}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">1 przedmiot do wyboru:</span>{' '}
                    <span className="text-secondary">
                      {selectedProgram.maturaCriteria.elective.join(', ')}
                    </span>
                  </div>
                  <p className="text-muted">{selectedProgram.maturaCriteria.note}</p>
                </div>
              )}
            </section>

            {/* Checklista dokumentów na studia */}
            <section className="card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-base">Checklista na studia</h3>
                <span className="font-mono text-xs font-semibold text-muted">
                  {selectedProgram.checklist.filter((c) => studiesChecked[c.id]).length}/
                  {selectedProgram.checklist.length}
                </span>
              </div>
              <ul className="divide-y divide-[var(--surface-border)]">
                {selectedProgram.checklist.map((item) => {
                  const done = Boolean(studiesChecked[item.id]);
                  return (
                    <li key={item.id} className="py-2.5">
                      <button
                        onClick={() => onToggleStudyItem(item.id)}
                        className="w-full flex items-start gap-2.5 text-left min-h-[44px] cursor-pointer"
                      >
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-sg-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className={`text-sm font-medium ${done ? 'line-through opacity-65' : ''}`}>
                            {item.label}
                          </div>
                          <div className="text-xs text-muted mt-0.5">{item.detail}</div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Ważne informacje + kontakt */}
            <section className="card p-4 sm:p-5 space-y-4">
              <h3 className="font-bold text-base">Ważne informacje i kontakt</h3>
              <ul className="list-disc list-inside text-xs sm:text-sm text-secondary space-y-1.5">
                {selectedProgram.importantNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>

              <div className="pt-3 border-t border-subtle space-y-1.5 text-xs text-secondary">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                  <span className="break-words min-w-0">{selectedProgram.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-muted" />
                  <span className="font-mono break-words min-w-0">{selectedProgram.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-muted" />
                  <span className="break-all sm:break-words min-w-0">{selectedProgram.email}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2">
                {selectedProgram.links.map((lnk) => (
                  <a
                    key={lnk.url}
                    href={lnk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sg-700 dark:text-sg-500 hover:underline min-h-[36px]"
                  >
                    {lnk.label} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
