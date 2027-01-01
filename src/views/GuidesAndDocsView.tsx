import { ServiceGuide } from '../components/ServiceGuide';
import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Plus,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { InterviewSimulator } from '../components/InterviewSimulator';
import { RankingPanel } from '../components/RankingPanel';
import { RanksView } from '../components/RanksView';
import { ABO_CHECKLIST, EXAM_DAY_CHECKLIST } from '../data/extraChecklists';
import {
  INTERVIEW_QUESTIONS,
  POLICJA_STAGES,
  SG_STAGES,
  SG_VS_POLICJA_COMPARISON,
} from '../data/prepGuides';
import { DEFAULT_RANKING_PROFILE } from '../data/rankingRules';
import { KSP_UNIT_INFO, SG_UNITS } from '../data/units';
import { scoreSgFitness } from '../lib/fitnessScoring';
import { calculateDocumentsProgress, getMedicalCertValidity } from '../lib/scheduleGenerator';
import type { AppState, DocStatus, DocumentItem, RankingProfile, SgUnitId } from '../types/app';

interface GuidesAndDocsViewProps {
  state: AppState;
  onUpdateDocument: (id: string, patch: Partial<DocumentItem>) => void;
  onAddDocument: (doc: DocumentItem) => void;
  onDeleteDocument: (id: string) => void;
  onUpdateInterviewNote: (id: string, note: string) => void;
  onUpdateInterviewRating: (id: string, rating: 'confident' | 'practice') => void;
  onUpdateRankingProfile: (profile: RankingProfile) => void;
  onUpdateMedicalCertDate: (dateIso: string) => void;
  onToggleAboItem: (id: string) => void;
  onToggleExamBagItem: (id: string) => void;
}

type GuideTab = 'service' | 'docs' | 'units' | 'stages' | 'interview' | 'ranking' | 'ranks' | 'examday' | 'compare';

const GROUP_LABELS: Record<DocumentItem['group'], string> = {
  zlozenie: 'Do złożenia',
  wglad: 'Do wglądu + kopia',
  punktowane: 'Dodatkowe / punktowane',
  test_tsf: 'Na test sprawnościowy',
};

const STATUS_META: Record<DocStatus, { label: string; className: string }> = {
  todo: { label: 'Do zrobienia', className: 'surface-muted text-secondary' },
  in_progress: { label: 'W trakcie', className: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-500' },
  done: { label: 'Gotowe', className: 'bg-sg-100 text-sg-800 dark:bg-sg-600/35 dark:text-sg-100' },
};

export function GuidesAndDocsView({
  state,
  onUpdateDocument,
  onAddDocument,
  onDeleteDocument,
  onUpdateInterviewNote,
  onUpdateInterviewRating,
  onUpdateRankingProfile,
  onUpdateMedicalCertDate,
  onToggleAboItem,
  onToggleExamBagItem,
}: GuidesAndDocsViewProps) {
  const [tab, setTab] = useState<GuideTab>('docs');
  const [docFilter, setDocFilter] = useState<'all' | 'sg' | 'policja'>('all');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocForm, setNewDocForm] = useState<'sg' | 'policja' | 'both'>('sg');

  const progress = calculateDocumentsProgress(state.documents, state.profile.activeFormation);
  const sgScore = useMemo(
    () => scoreSgFitness(state.sgInputs, state.profile.gender, state.profile.ageGroup),
    [state.sgInputs, state.profile.gender, state.profile.ageGroup]
  );
  const certValidity = state.medicalCertDate
    ? getMedicalCertValidity(state.medicalCertDate)
    : null;
  const aboChecked = state.aboChecked ?? {};
  const examBagChecked = state.examBagChecked ?? {};
  const aboDoneCount = ABO_CHECKLIST.filter((i) => aboChecked[i.id]).length;
  const bagDoneCount = EXAM_DAY_CHECKLIST.filter((i) => examBagChecked[i.id]).length;
  const bagGroups = useMemo(() => {
    const groups: Record<string, typeof EXAM_DAY_CHECKLIST> = {};
    for (const item of EXAM_DAY_CHECKLIST) {
      const g = item.group ?? 'Inne';
      if (!groups[g]) groups[g] = [];
      groups[g].push(item);
    }
    return groups;
  }, []);
  const filteredDocs = state.documents.filter((d) =>
    docFilter === 'all' ? true : d.formation === 'both' || d.formation === docFilter
  );

  const cycleStatus = (current: DocStatus): DocStatus =>
    current === 'todo' ? 'in_progress' : current === 'in_progress' ? 'done' : 'todo';

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;
    onAddDocument({
      id: `doc-custom-${Date.now()}`,
      formation: newDocForm,
      title: newDocTitle.trim(),
      detail: 'Pozycja dodana ręcznie.',
      group: 'zlozenie',
      required: false,
      status: 'todo',
      note: '',
      isCustom: true,
    });
    setNewDocTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">Porady i dokumenty</h1>
          <p className="text-sm text-secondary mt-1">
            Dokumenty: <strong>{progress.done}/{progress.total}</strong> gotowe ({progress.percent}%) ·
            NwOSG, MOSG, POSG & KSP
          </p>
        </div>

        <div className="sections">
          {(
            [
              { id: 'docs', label: 'Dokumenty' },
              { id: 'units', label: 'Jednostki' },
              {id:'service',label:'Służba i grafik'},
              { id: 'stages', label: 'Etapy i porady' },
              { id: 'interview', label: 'Rozmowa' },
              { id: 'ranking', label: 'Ranking' },
              { id: 'ranks', label: 'Stopnie' },
              { id: 'examday', label: 'Dzień egzaminu & ABO' },
              { id: 'compare', label: 'SG vs KSP' },
            ] as { id: GuideTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'bg-[var(--surface-card)] shadow-xs text-[var(--text-primary)]'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* CHECKLISTA DOKUMENTÓW */}
      {tab === 'docs' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center flex-nowrap gap-1.5 max-w-full overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', label: 'Wszystkie' },
                  { id: 'sg', label: 'Straż Graniczna' },
                  { id: 'policja', label: 'Policja (KSP)' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setDocFilter(f.id)}
                  className={`px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    docFilter === f.id ? 'bg-sg-800 text-white' : 'surface-muted text-secondary'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddDoc} className="flex flex-col sm:flex-row w-full sm:w-auto gap-2">
              <input
                type="text"
                placeholder="Dodaj własny dokument..."
                value={newDocTitle}
                onChange={(e) => setNewDocTitle(e.target.value)}
                className="w-full sm:w-56 min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-transparent text-xs"
              />
              <div className="flex gap-2">
                <select
                  value={newDocForm}
                  onChange={(e) => setNewDocForm(e.target.value as 'sg' | 'policja' | 'both')}
                  className="flex-1 sm:flex-none min-h-[44px] px-2.5 py-2 rounded-lg border border-subtle bg-[var(--surface-card)] text-xs"
                >
                  <option value="sg">SG</option>
                  <option value="policja">KSP</option>
                  <option value="both">Obie</option>
                </select>
                <button
                  type="submit"
                  className="shrink-0 min-h-[44px] inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-sg-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Dodaj
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-3">
            {filteredDocs.map((doc) => {
              const st = STATUS_META[doc.status];
              return (
                <div key={doc.id} className="card p-4 flex flex-col sm:flex-row sm:items-start gap-3">
                  <button
                    onClick={() => onUpdateDocument(doc.id, { status: cycleStatus(doc.status) })}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 flex items-center gap-1.5 cursor-pointer self-start ${st.className}`}
                    title="Kliknij, aby zmienić status"
                  >
                    {doc.status === 'done' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {st.label}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-semibold text-sm ${doc.status === 'done' ? 'line-through opacity-70' : ''}`}>
                        {doc.title}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full surface-muted text-muted font-medium">
                        {GROUP_LABELS[doc.group]}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          doc.formation === 'policja'
                            ? 'bg-pol-100 text-pol-800 dark:bg-pol-800/35 dark:text-pol-100'
                            : doc.formation === 'sg'
                              ? 'bg-sg-100 text-sg-800 dark:bg-sg-600/35 dark:text-sg-100'
                              : 'surface-muted text-secondary'
                        }`}
                      >
                        {doc.formation === 'policja' ? 'KSP' : doc.formation === 'sg' ? 'SG' : 'SG + KSP'}
                      </span>
                    </div>
                    <p className="text-xs text-secondary">{doc.detail}</p>
                    <input
                      type="text"
                      placeholder="Notatka (np. data ważności, termin wizyty)..."
                      value={doc.note}
                      onChange={(e) => onUpdateDocument(doc.id, { note: e.target.value })}
                      className="mt-1.5 w-full sm:max-w-md min-h-[40px] px-2.5 py-1.5 rounded-lg border border-subtle bg-transparent text-xs"
                    />
                  </div>

                  {doc.isCustom && (
                    <button
                      onClick={() => onDeleteDocument(doc.id)}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-muted hover:text-red-600 cursor-pointer self-start shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* JEDNOSTKI (NwOSG, MOSG, POSG, KSP) */}
      {tab === 'units' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {(['nwosg', 'mosg', 'posg'] as SgUnitId[]).map((uid) => {
            const u = SG_UNITS[uid];
            return (
              <div key={uid} className="card p-4 sm:p-5 space-y-3 border-t-4 border-t-sg-800 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-sg-700 dark:text-sg-500">
                    Straż Graniczna · {u.code}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sg-100 text-sg-800 dark:bg-sg-600/35 dark:text-sg-100">
                    {u.priorityLabel}
                  </span>
                </div>
                <h2 className="font-bold text-base break-words">{u.name}</h2>
                <div className="space-y-1.5 text-xs text-secondary min-w-0">
                  <div className="flex items-start gap-2 min-w-0">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                    <span className="min-w-0 break-words">{u.address}</span>
                  </div>
                  <div className="flex items-start gap-2 min-w-0">
                    <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                    <span className="font-mono min-w-0 break-words">{u.phone}</span>
                  </div>
                  <div className="flex items-start gap-2 min-w-0">
                    <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                    <span className="min-w-0 break-all sm:break-words">{u.email}</span>
                  </div>
                </div>
                <p className="text-xs p-3 rounded-xl surface-muted text-secondary break-words">
                  <strong>Limity / 2027:</strong> {u.limit2027Note}
                </p>
                <p className="text-xs text-secondary break-words">{u.submissionNote}</p>
                {u.submissionLocations && (
                  <div className="p-2.5 rounded-xl surface-muted space-y-1">
                    <div className="text-[11px] font-bold">Punkty przyjmowania dokumentów (po umówieniu):</div>
                    <ul className="list-disc list-inside text-[11px] text-secondary space-y-0.5 break-words">
                      {u.submissionLocations.map((loc) => (
                        <li key={loc}>{loc}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {u.upcomingExamNote && (
                  <p className="text-xs p-2.5 rounded-xl border border-amber-500/40 bg-amber-100/60 dark:bg-amber-500/12 text-secondary break-words">
                    <strong>Termin testu wiedzy:</strong> {u.upcomingExamNote}
                  </p>
                )}
                {u.trialTsfPhone && (
                  <p className="text-xs text-secondary font-mono break-words">{u.trialTsfPhone}</p>
                )}
                {u.salaryNote && (
                  <p className="text-xs p-2.5 rounded-xl bg-sg-50 dark:bg-sg-800/25 border border-sg-500/30 text-secondary break-words">
                    <strong>Uposażenie:</strong> {u.salaryNote}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 min-w-0">
                  <a
                    href={u.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sg-700 dark:text-sg-500 hover:underline break-words"
                  >
                    Strona naboru {u.code} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  {u.extraLinks?.map((lnk) => (
                    <a
                      key={lnk.url}
                      href={lnk.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-secondary hover:text-sg-700 dark:hover:text-sg-100 hover:underline break-words"
                    >
                      {lnk.label} <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="card p-4 sm:p-5 space-y-3 border-t-4 border-t-pol-800 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-pol-800 dark:text-pol-100">
                Policja · {KSP_UNIT_INFO.code}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-pol-100 text-pol-800 dark:bg-pol-800/35 dark:text-pol-100">
                Równolegle
              </span>
            </div>
            <h2 className="font-bold text-base break-words">{KSP_UNIT_INFO.name}</h2>
            <div className="space-y-1.5 text-xs text-secondary min-w-0">
              <div className="flex items-start gap-2 min-w-0">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                <span className="min-w-0 break-words">{KSP_UNIT_INFO.address}</span>
              </div>
              <div className="flex items-start gap-2 min-w-0">
                <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                <span className="min-w-0 break-words">{KSP_UNIT_INFO.hours}</span>
              </div>
              <div className="flex items-start gap-2 min-w-0">
                <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                <span className="font-mono min-w-0 break-words">{KSP_UNIT_INFO.phone}</span>
              </div>
              <div className="flex items-start gap-2 min-w-0">
                <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted" />
                <span className="min-w-0 break-all sm:break-words">{KSP_UNIT_INFO.email}</span>
              </div>
            </div>
            <p className="text-xs p-3 rounded-xl surface-muted text-secondary break-words">
              <strong>Nabór 2027:</strong> {KSP_UNIT_INFO.limit2027Note}
            </p>
            <p className="text-xs text-secondary break-words">{KSP_UNIT_INFO.submissionNote}</p>
            <p className="text-xs p-2.5 rounded-xl bg-pol-50 dark:bg-pol-800/25 border border-pol-800/25 text-secondary break-words">
              <strong>Uposażenie:</strong> {KSP_UNIT_INFO.salaryNote}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 min-w-0">
              <a
                href={KSP_UNIT_INFO.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-pol-800 dark:text-pol-100 hover:underline break-all sm:break-normal"
              >
                rekrutacja-ksp.policja.gov.pl <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
              {KSP_UNIT_INFO.extraLinks.map((lnk) => (
                <a
                  key={lnk.url}
                  href={lnk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-secondary hover:text-pol-800 dark:hover:text-pol-100 hover:underline break-words"
                >
                  {lnk.label} <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ETAPY I PORADY */}
      {tab === 'stages' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="space-y-3">
            <h2 className="font-bold text-lg text-sg-800 dark:text-sg-100">Etapy rekrutacji — Straż Graniczna</h2>
            {SG_STAGES.map((s) => (
              <div key={s.step} className="card p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm">
                    {s.step}. {s.title}
                  </div>
                  <span className="text-[11px] font-mono text-muted shrink-0">{s.durationHint}</span>
                </div>
                <p className="text-xs text-secondary">{s.summary}</p>
                <ul className="list-disc list-inside text-xs text-secondary space-y-1">
                  {s.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="font-bold text-lg text-pol-800 dark:text-pol-100">Etapy rekrutacji — Policja (KSP)</h2>
            {POLICJA_STAGES.map((s) => (
              <div key={s.step} className="card p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm">
                    {s.step}. {s.title}
                  </div>
                  <span className="text-[11px] font-mono text-muted shrink-0">{s.durationHint}</span>
                </div>
                <p className="text-xs text-secondary">{s.summary}</p>
                <ul className="list-disc list-inside text-xs text-secondary space-y-1">
                  {s.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* ROZMOWA KWALIFIKACYJNA */}
      {tab === 'interview' && (
        <div className="space-y-6">
          <InterviewSimulator
            notes={state.interviewNotes}
            ratings={state.interviewRatings ?? {}}
            onUpdateNote={onUpdateInterviewNote}
            onUpdateRating={onUpdateInterviewRating}
            activeFormation={state.profile.activeFormation}
          />

          <div className="space-y-3">
            <h2 className="font-bold text-base">Lista wszystkich pytań ({INTERVIEW_QUESTIONS.length})</h2>
            <p className="text-xs text-secondary">
              Przygotuj swoje odpowiedzi na najczęstsze pytania komisji — wszystko zapisuje się lokalnie.
            </p>
            {INTERVIEW_QUESTIONS.map((q) => (
              <div key={q.id} className="card p-4 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      q.formation === 'policja'
                        ? 'bg-pol-100 text-pol-800 dark:bg-pol-800/35 dark:text-pol-100'
                        : q.formation === 'sg'
                          ? 'bg-sg-100 text-sg-800 dark:bg-sg-600/35 dark:text-sg-100'
                          : 'surface-muted text-secondary'
                    }`}
                  >
                    {q.formation === 'policja' ? 'KSP' : q.formation === 'sg' ? 'SG' : 'SG + KSP'}
                  </span>
                  <span className="font-semibold text-sm">{q.question}</span>
                </div>
                <p className="text-xs text-muted">Wskazówka: {q.hint}</p>
                <textarea
                  rows={2}
                  placeholder="Twoja odpowiedź / punkty do zapamiętania..."
                  value={state.interviewNotes[q.id] ?? ''}
                  onChange={(e) => onUpdateInterviewNote(q.id, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-subtle bg-transparent text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RANKING */}
      {tab === 'ranking' && (
        <RankingPanel
          rankingProfile={state.rankingProfile ?? DEFAULT_RANKING_PROFILE}
          onChange={onUpdateRankingProfile}
          sgTsfPoints={sgScore.recruitmentPoints}
          activeFormation={state.profile.activeFormation}
        />
      )}

      {/* STOPNIE */}
      {tab === 'service' && <ServiceGuide/>}
      {tab === 'ranks' && <RanksView />}

      {/* DZIEŃ EGZAMINU & ABO */}
      {tab === 'examday' && (
        <div className="space-y-6">
          {/* 30-day medical cert alert & picker */}
          <section className="card p-4 sm:p-5 space-y-3 border-t-4 border-t-amber-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Stethoscope className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-bold text-base">Zaświadczenie lekarskie na TSF SG (30 dni)</h2>
                  <p className="text-xs text-secondary">
                    Wpisz datę wystawienia zaświadczenia, aby pilnować 30-dniowego terminu ważności.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="date"
                  value={state.medicalCertDate ?? ''}
                  onChange={(e) => onUpdateMedicalCertDate(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-subtle bg-[var(--surface-card)] text-sm font-mono"
                />
                {state.medicalCertDate && (
                  <button
                    onClick={() => onUpdateMedicalCertDate('')}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-subtle text-xs font-semibold text-muted hover:text-red-600 cursor-pointer"
                  >
                    Wyczyść
                  </button>
                )}
              </div>
            </div>
            {certValidity && (
              <div
                className={`p-3 rounded-xl text-xs sm:text-sm font-medium border ${
                  certValidity.status === 'expired'
                    ? 'border-red-500/50 bg-red-100/70 dark:bg-red-900/25 text-red-800 dark:text-red-200'
                    : certValidity.status === 'warning'
                      ? 'border-amber-500/50 bg-amber-100/70 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200'
                      : 'border-sg-500/40 bg-sg-50 dark:bg-sg-800/25 text-sg-900 dark:text-sg-100'
                }`}
              >
                Ważne do: <strong className="font-mono">{certValidity.validUntil}</strong> ·{' '}
                {certValidity.status === 'expired'
                  ? `WYGASŁO ${Math.abs(certValidity.daysLeft)} dni temu — umów nowe zaświadczenie!`
                  : certValidity.status === 'warning'
                    ? `Uwaga: zostało tylko ${certValidity.daysLeft} dni!`
                    : `OK — pozostało ${certValidity.daysLeft} dni ważności.`}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* ABO checklist */}
            <section className="card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base">Przygotowanie do ABO</h2>
                  <p className="text-xs text-secondary">Zbierz dane przed wypełnieniem Ankiety Bezpieczeństwa Osobowego.</p>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full surface-muted shrink-0">
                  {aboDoneCount}/{ABO_CHECKLIST.length}
                </span>
              </div>
              <ul className="divide-y divide-[var(--surface-border)]">
                {ABO_CHECKLIST.map((item) => {
                  const checked = Boolean(aboChecked[item.id]);
                  return (
                    <li key={item.id} className="py-2.5">
                      <button
                        onClick={() => onToggleAboItem(item.id)}
                        className="w-full text-left flex items-start gap-2.5 min-h-[44px] cursor-pointer"
                      >
                        <span className="pt-0.5 shrink-0 text-muted">
                          {checked ? (
                            <CheckCircle2 className="w-5 h-5 text-sg-600" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className={`block text-sm font-semibold ${checked ? 'line-through opacity-65' : ''}`}>
                            {item.title}
                          </span>
                          <span className="block text-xs text-secondary mt-0.5">{item.detail}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Exam day packing checklist */}
            <section className="card p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base">Checklista dnia egzaminu</h2>
                  <p className="text-xs text-secondary">Co spakować na poszczególne etapy rekrutacji.</p>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full surface-muted shrink-0">
                  {bagDoneCount}/{EXAM_DAY_CHECKLIST.length}
                </span>
              </div>

              {Object.entries(bagGroups).map(([groupName, items]) => (
                <div key={groupName} className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted pt-1">
                    {groupName}
                  </div>
                  <ul className="divide-y divide-[var(--surface-border)] rounded-xl border border-subtle px-3">
                    {items.map((item) => {
                      const checked = Boolean(examBagChecked[item.id]);
                      return (
                        <li key={item.id} className="py-2">
                          <button
                            onClick={() => onToggleExamBagItem(item.id)}
                            className="w-full text-left flex items-start gap-2.5 min-h-[44px] cursor-pointer"
                          >
                            <span className="pt-0.5 shrink-0 text-muted">
                              {checked ? (
                                <CheckCircle2 className="w-5 h-5 text-sg-600" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className={`block text-sm font-semibold ${checked ? 'line-through opacity-65' : ''}`}>
                                {item.title}
                              </span>
                              <span className="block text-xs text-secondary mt-0.5">{item.detail}</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}

      {/* PORÓWNANIE SG VS KSP */}
      {tab === 'compare' && (
        <>
          <div className="space-y-3 md:hidden">
            {SG_VS_POLICJA_COMPARISON.map((row) => (
              <div key={row.aspect} className="card p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-muted">
                  {row.aspect}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <div className="p-2.5 rounded-xl bg-sg-50/70 dark:bg-sg-800/20 border-l-2 border-sg-800 space-y-0.5">
                    <div className="text-[11px] font-bold text-sg-800 dark:text-sg-100">
                      Straż Graniczna
                    </div>
                    <p className="text-xs text-secondary">{row.sg}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-pol-50/70 dark:bg-pol-800/20 border-l-2 border-pol-800 space-y-0.5">
                    <div className="text-[11px] font-bold text-pol-800 dark:text-pol-100">
                      Policja (KSP)
                    </div>
                    <p className="text-xs text-secondary">{row.policja}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-subtle surface-muted text-left">
                  <th className="p-3.5 font-semibold text-xs uppercase tracking-wider text-muted w-1/4">
                    Kryterium
                  </th>
                  <th className="p-3.5 font-bold text-sg-800 dark:text-sg-100 w-[37.5%]">
                    Straż Graniczna
                  </th>
                  <th className="p-3.5 font-bold text-pol-800 dark:text-pol-100 w-[37.5%]">
                    Policja (KSP)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--surface-border)]">
                {SG_VS_POLICJA_COMPARISON.map((row) => (
                  <tr key={row.aspect}>
                    <td className="p-3.5 font-semibold text-xs">{row.aspect}</td>
                    <td className="p-3.5 text-xs text-secondary">{row.sg}</td>
                    <td className="p-3.5 text-xs text-secondary">{row.policja}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
