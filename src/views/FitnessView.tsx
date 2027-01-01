import { TrainingTools } from '../components/TrainingTools';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Timer,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EnvelopeDiagram } from '../components/EnvelopeDiagram';
import { POLICJA_NORMS, SG_NORMS, SG_TRIAL_META } from '../data/fitnessNorms';
import { TRAINING_PLAN_BASE, TRAINING_PLAN_SPRINT } from '../data/prepGuides';
import { playBeep, playFinishSignal } from '../lib/audioTimer';
import {
  formatSecondsToMinSec,
  parseMinSecToSeconds,
  scorePolicjaFitness,
  scoreSgFitness,
} from '../lib/fitnessScoring';
import { todayIsoDate } from '../lib/scheduleGenerator';
import type {
  AgeGroup,
  AppState,
  FitnessLogEntry,
  FlexibilityLevel,
  Gender,
  PolicjaTrialId,
  PolicjaTrialInputs,
  SgTrialId,
  SgTrialInputs,
  SingleFormation,
} from '../types/app';

interface FitnessViewProps {
  onMeasurements: (entries:AppState['measurements'])=>void;
  initialTab?: FitnessTab;
  state: AppState;
  onUpdateSgInputs: (inputs: SgTrialInputs) => void;
  onUpdatePolInputs: (inputs: PolicjaTrialInputs) => void;
  onUpdateProfile: (patch: { gender?: Gender; ageGroup?: AgeGroup }) => void;
  onAddLog: (entry: FitnessLogEntry) => void;
  onDeleteLog: (id: string) => void;
}

type FitnessTab = 'tools' | 'calc' | 'timer' | 'plan' | 'history';

export function FitnessView({
  initialTab='calc',
  state,
  onUpdateSgInputs,
  onUpdatePolInputs,
  onUpdateProfile,
  onAddLog,
  onDeleteLog,
  onMeasurements,
}: FitnessViewProps) {
  const [subTab, setSubTab] = useState<FitnessTab>(initialTab);
  const [calcFormation, setCalcFormation] = useState<SingleFormation>(
    state.profile.activeFormation === 'policja' ? 'policja' : 'sg'
  );
  const [runInputText, setRunInputText] = useState(() =>
    state.sgInputs.bieg === '' ? '' : formatSecondsToMinSec(Number(state.sgInputs.bieg))
  );
  const [savedNotice, setSavedNotice] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [splitDistance, setSplitDistance] = useState<1000 | 600>(1000);
  const [splitTargetText, setSplitTargetText] = useState('4:25');

  // Timer / Stopwatch
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'countdown'>('countdown');
  const [presetSeconds, setPresetSeconds] = useState(60);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [presetLabel, setPresetLabel] = useState('Skrętoskłony SG (60 s)');
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  const lastBeepSecRef = useRef<number>(-1);

  const { gender, ageGroup } = state.profile;
  const norms = SG_NORMS[gender][ageGroup];
  const sgScore = useMemo(
    () => scoreSgFitness(state.sgInputs, gender, ageGroup),
    [state.sgInputs, gender, ageGroup]
  );
  const polScore = useMemo(() => scorePolicjaFitness(state.polInputs), [state.polInputs]);

  useEffect(() => {
    if (!running) return;
    lastTickRef.current = performance.now();
    const tick = (now: number) => {
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      setElapsedMs((prev) => {
        const next = prev + delta;
        if (timerMode === 'countdown') {
          const remainingSec = Math.ceil((presetSeconds * 1000 - next) / 1000);
          if (soundEnabled && remainingSec <= 3 && remainingSec >= 1 && remainingSec !== lastBeepSecRef.current) {
            lastBeepSecRef.current = remainingSec;
            playBeep(660, 100, 0.14);
          }
          if (next >= presetSeconds * 1000) {
            setRunning(false);
            if (soundEnabled) playFinishSignal();
            return presetSeconds * 1000;
          }
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, timerMode, presetSeconds, soundEnabled]);

  const selectPreset = (label: string, mode: 'stopwatch' | 'countdown', sec = 60) => {
    setRunning(false);
    setPresetLabel(label);
    setTimerMode(mode);
    setPresetSeconds(sec);
    setElapsedMs(0);
    lastBeepSecRef.current = -1;
  };

  const displayTimerMs = timerMode === 'countdown' ? Math.max(0, presetSeconds * 1000 - elapsedMs) : elapsedMs;
  const formatTimer = (ms: number) => {
    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const secs = totalSec % 60;
    const mins = Math.floor(totalSec / 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
  };

  const handleSaveLog = (formation: SingleFormation) => {
    const entry: FitnessLogEntry = {
      id: `fit-${Date.now()}`,
      date: todayIsoDate(),
      formation,
      ...(formation === 'sg'
        ? {
            sgInputs: { ...state.sgInputs },
            sgTotal: sgScore.totalGrades,
            sgRecruitmentPoints: sgScore.recruitmentPoints,
          }
        : {
            polInputs: { ...state.polInputs },
            polTotal: polScore.totalPoints,
            polPassed: polScore.passed,
          }),
      notes: logNotes.trim() || undefined,
    };
    onAddLog(entry);
    setLogNotes('');
    setSavedNotice('Wynik zapisany w dzienniku treningów!');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const sgChartData = state.fitnessLogs
    .filter((l) => l.formation === 'sg' && l.sgTotal !== undefined)
    .slice(-15)
    .map((l) => ({ date: l.date.slice(5), pkt: l.sgTotal }));

  const polChartData = state.fitnessLogs
    .filter((l) => l.formation === 'policja' && l.polTotal !== undefined)
    .slice(-15)
    .map((l) => ({ date: l.date.slice(5), pkt: l.polTotal }));

  const gradeBadge = (grade: 0 | 3 | 4 | 5) => {
    if (grade === 5) return 'bg-sg-600 text-white';
    if (grade === 4) return 'bg-sg-100 text-sg-800 dark:bg-sg-600/35 dark:text-sg-100';
    if (grade === 3) return 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-500';
    return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">Sprawność fizyczna</h1>
          <p className="text-sm text-secondary mt-1">
            Normy SG 2025/2026 ({gender === 'M' ? 'Mężczyźni' : 'Kobiety'},{' '}
            {ageGroup === 'under30' ? 'do 30 lat' : 'od 31 lat'}) · Policja (Dz.U. 2025 poz. 248)
          </p>
        </div>

        <div className="sections">
          {(
            [
              { id: 'calc', label: 'Kalkulator' },
              { id: 'timer', label: 'Stoper / Timer' },
              { id: 'plan', label: 'Plan i technika' },
              { id: 'history', label: 'Dziennik' },
              {id:'tools',label:'Egzamin i postępy'},
            ] as { id: FitnessTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              aria-pressed={subTab === t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                subTab === t.id
                  ? 'bg-[var(--surface-card)] shadow-xs text-[var(--text-primary)]'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'tools' && <TrainingTools state={state} formation={calcFormation} choose={setCalcFormation} save={onMeasurements} log={()=>handleSaveLog(calcFormation)} update={(key,value)=>{
        if(key==='bieg')setRunInputText(value===''?'':formatSecondsToMinSec(value));
        if(calcFormation==='sg')onUpdateSgInputs({...state.sgInputs,[key]:value});
        else onUpdatePolInputs({...state.polInputs,[key]:value});
      }}/>}
      {/* KALKULATOR */}
      {subTab === 'calc' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center flex-nowrap p-1 rounded-xl surface-muted max-w-full overflow-x-auto no-scrollbar">
              <button
                onClick={() => setCalcFormation('sg')}
                className={`px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  calcFormation === 'sg' ? 'bg-sg-800 text-white' : 'text-secondary'
                }`}
              >
                Straż Graniczna (6 prób)
              </button>
              <button
                onClick={() => setCalcFormation('policja')}
                className={`px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  calcFormation === 'policja' ? 'bg-pol-800 text-white' : 'text-secondary'
                }`}
              >
                Policja / KSP (4 próby)
              </button>
            </div>

            {calcFormation === 'sg' && (
              <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
                <select
                  value={gender}
                  onChange={(e) => onUpdateProfile({ gender: e.target.value as Gender })}
                  className="flex-1 sm:flex-none min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-[var(--surface-card)]"
                >
                  <option value="M">Mężczyzna</option>
                  <option value="K">Kobieta</option>
                </select>
                <select
                  value={ageGroup}
                  onChange={(e) => onUpdateProfile({ ageGroup: e.target.value as AgeGroup })}
                  className="flex-1 sm:flex-none min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-[var(--surface-card)]"
                >
                  <option value="under30">do 30 lat</option>
                  <option value="over31">od 31 lat</option>
                </select>
              </div>
            )}
          </div>

          {calcFormation === 'sg' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 card p-5 space-y-4">
                <h2 className="font-bold text-base">Wpisz aktualne wyniki prób SG (kolejność 1→6)</h2>

                {(
                  [
                    { id: 'pompki', label: '1. Pompki (bez przerwy)', placeholder: 'np. 32', step: '1', unit: 'powt.', inputMode: 'numeric' },
                    { id: 'koperta', label: '2. Bieg „koperta” (3×5 m)', placeholder: 'np. 25.4', step: '0.1', unit: 's', inputMode: 'decimal' },
                    { id: 'skok', label: '3. Skok w dal z miejsca', placeholder: 'np. 220', step: '1', unit: 'cm', inputMode: 'numeric' },
                    { id: 'skretosklony', label: '4. Skrętoskłony (60 s)', placeholder: 'np. 41', step: '1', unit: 'powt.', inputMode: 'numeric' },
                  ] as const
                ).map((item) => {
                  const n = norms[item.id];
                  const g = sgScore.trials[item.id].grade;
                  return (
                    <div key={item.id} className="flex flex-col sm:grid sm:grid-cols-12 gap-2 sm:gap-3 sm:items-center pb-3 border-b border-subtle last:border-0">
                      <div className="sm:col-span-6 min-w-0">
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className="text-[11px] text-muted font-mono">
                          dst(3): {n.dst} · db(4): {n.db} · bdb(5): {n.bdb} {item.unit}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:col-span-6">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <input
                            type="number"
                            inputMode={item.inputMode}
                            step={item.step}
                            min={0}
                            placeholder={item.placeholder}
                            value={state.sgInputs[item.id]}
                            onChange={(e) => {
                              const raw = e.target.value;
                              onUpdateSgInputs({
                                ...state.sgInputs,
                                [item.id]: raw === '' ? '' : Number(raw),
                              });
                            }}
                            className="w-full min-w-0 min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-transparent font-mono text-sm"
                          />
                          <span className="text-xs text-muted w-10 shrink-0">{item.unit}</span>
                        </div>
                        <span className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold shrink-0 min-w-[54px] text-center ${gradeBadge(g)}`}>
                          {g === 0 ? '0 pkt' : `oc. ${g}`}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* 5. Skłon w przód */}
                <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2 sm:gap-3 sm:items-center pb-3 border-b border-subtle">
                  <div className="sm:col-span-6 min-w-0">
                    <div className="text-sm font-medium">5. Skłon tułowia w przód (utrzymanie 3 s)</div>
                    <div className="text-[11px] text-muted">
                      Wybierz najwyższy poziom, który utrzymujesz bez uginania kolan.
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-6">
                    <select
                      value={state.sgInputs.sklon}
                      onChange={(e) =>
                        onUpdateSgInputs({
                          ...state.sgInputs,
                          sklon: Number(e.target.value) as FlexibilityLevel,
                        })
                      }
                      className="flex-1 min-w-0 min-h-[44px] px-2.5 py-2 rounded-lg border border-subtle bg-[var(--surface-card)] text-xs"
                    >
                      <option value={0}>0 — poniżej normy</option>
                      <option value={1}>3 — {norms.sklonDescriptions.dst}</option>
                      <option value={2}>4 — {norms.sklonDescriptions.db}</option>
                      <option value={3}>5 — {norms.sklonDescriptions.bdb}</option>
                    </select>
                    <span className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold shrink-0 min-w-[54px] text-center ${gradeBadge(sgScore.trials.sklon.grade)}`}>
                      {sgScore.trials.sklon.grade === 0 ? '0 pkt' : `oc. ${sgScore.trials.sklon.grade}`}
                    </span>
                  </div>
                </div>

                {/* 6. Bieg 1000/600m */}
                <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2 sm:gap-3 sm:items-center">
                  <div className="sm:col-span-6 min-w-0">
                    <div className="text-sm font-medium">6. Bieg wytrzymałościowy ({norms.bieg.distanceLabel})</div>
                    <div className="text-[11px] text-muted font-mono">
                      dst(3): {formatSecondsToMinSec(norms.bieg.dst)} · db(4):{' '}
                      {formatSecondsToMinSec(norms.bieg.db)} · bdb(5):{' '}
                      {formatSecondsToMinSec(norms.bieg.bdb)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-6">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <input
                        type="text"
                        inputMode="text"
                        placeholder="np. 4:20 lub 260"
                        value={runInputText}
                        onChange={(e) => {
                          setRunInputText(e.target.value);
                          onUpdateSgInputs({
                            ...state.sgInputs,
                            bieg: parseMinSecToSeconds(e.target.value),
                          });
                        }}
                        className="w-full min-w-0 min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-transparent font-mono text-sm"
                      />
                      <span className="text-xs text-muted w-10 shrink-0">m:s</span>
                    </div>
                    <span className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold shrink-0 min-w-[54px] text-center ${gradeBadge(sgScore.trials.bieg.grade)}`}>
                      {sgScore.trials.bieg.grade === 0 ? '0 pkt' : `oc. ${sgScore.trials.bieg.grade}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary card SG */}
              <div className="card p-5 space-y-4 h-fit">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Wynik końcowy SG
                </div>
                <div className="font-mono text-4xl font-bold">
                  {sgScore.totalGrades} <span className="text-xl text-muted">/ 30</span>
                </div>
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold ${
                    sgScore.passed
                      ? 'bg-sg-100 text-sg-800 dark:bg-sg-600/35 dark:text-sg-100'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                  }`}
                >
                  {sgScore.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {sgScore.passed ? 'TEST ZDANY' : `Brakuje ${15 - sgScore.totalGrades} pkt do progu 15`}
                </div>
                <div className="p-3.5 rounded-xl surface-muted space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-secondary">Punkty rekrutacyjne:</span>
                    <span className="font-mono font-bold">{sgScore.recruitmentPoints} / 6 pkt</span>
                  </div>
                  <div className="text-[11px] text-muted pt-1">
                    Skala: 15→1 · 16–18→2 · 19–21→3 · 22–24→4 · 25–27→5 · 28–30→6 pkt.
                    Można nadrobić jedną słabszą próbę (0 pkt), jeśli suma ≥ 15.
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Notatka do pomiaru (opcjonalnie)"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-transparent text-xs"
                />
                <button
                  onClick={() => handleSaveLog('sg')}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sg-800 hover:bg-sg-700 text-white text-sm font-semibold cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Zapisz wynik w dzienniku
                </button>
                {savedNotice && <div className="text-xs text-sg-700 font-semibold text-center">{savedNotice}</div>}
              </div>
            </div>
          ) : (
            /* POLICJA CALCULATOR */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 card p-5 space-y-4">
                <h2 className="font-bold text-base">Wpisz wyniki prób Policji (Dz.U. 2025 poz. 248)</h2>
                {(
                  [
                    { id: 'pilka', label: '1. Rzut piłką lekarską 3 kg', placeholder: 'np. 9.2', step: '0.1', inputMode: 'decimal' },
                    { id: 'brzuszki', label: '2. Siady z leżenia (brzuszki 30 s)', placeholder: 'np. 23', step: '1', inputMode: 'numeric' },
                    { id: 'koperta_pol', label: '3. Bieg ze zmianą kierunku (koperta 3 okr.)', placeholder: 'np. 26.8', step: '0.1', inputMode: 'decimal' },
                    { id: 'wahadlowy', label: '4. Bieg wahadłowy 90 s (odcinki 10 m)', placeholder: 'np. 21', step: '1', inputMode: 'numeric' },
                  ] as { id: PolicjaTrialId; label: string; placeholder: string; step: string; inputMode: 'numeric' | 'decimal' }[]
                ).map((item) => {
                  const n = POLICJA_NORMS[item.id];
                  const res = polScore.trials[item.id];
                  return (
                    <div key={item.id} className="flex flex-col sm:grid sm:grid-cols-12 gap-2 sm:gap-3 sm:items-center pb-3 border-b border-subtle last:border-0">
                      <div className="sm:col-span-6 min-w-0">
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className="text-[11px] text-muted font-mono">
                          min: {n.minPass} {n.unit} · 15 pkt: {n.maxFor15} {n.unit}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:col-span-6">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <input
                            type="number"
                            inputMode={item.inputMode}
                            step={item.step}
                            min={0}
                            placeholder={item.placeholder}
                            value={state.polInputs[item.id]}
                            onChange={(e) => {
                              const raw = e.target.value;
                              onUpdatePolInputs({
                                ...state.polInputs,
                                [item.id]: raw === '' ? '' : Number(raw),
                              });
                            }}
                            className="w-full min-w-0 min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-transparent font-mono text-sm"
                          />
                          <span className="text-xs text-muted w-12 shrink-0">{n.unit}</span>
                        </div>
                        <span
                          className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold shrink-0 min-w-[54px] text-center ${
                            res.passed
                              ? 'bg-pol-100 text-pol-800 dark:bg-pol-800/40 dark:text-pol-100'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                          }`}
                        >
                          {res.points} pkt
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="card p-5 space-y-4 h-fit">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Wynik końcowy KSP
                </div>
                <div className="font-mono text-4xl font-bold">
                  {polScore.totalPoints} <span className="text-xl text-muted">/ 60</span>
                </div>
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold ${
                    polScore.passed
                      ? 'bg-pol-100 text-pol-800 dark:bg-pol-800/40 dark:text-pol-100'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                  }`}
                >
                  {polScore.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {polScore.passed ? 'TEST ZDANY' : 'DO POPRAWY'}
                </div>
                <p className="text-xs text-secondary">
                  Wymóg zaliczenia: <strong>≥ 32 pkt</strong> oraz zaliczenie wszystkich 4 prób (0 pkt z
                  jednej = koniec testu, poprawka po 14 dniach). Test identyczny dla M i K.
                </p>
                <input
                  type="text"
                  placeholder="Notatka do pomiaru (opcjonalnie)"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-transparent text-xs"
                />
                <button
                  onClick={() => handleSaveLog('policja')}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-pol-800 hover:bg-pol-700 text-white text-sm font-semibold cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Zapisz wynik w dzienniku
                </button>
                {savedNotice && <div className="text-xs text-pol-800 font-semibold text-center">{savedNotice}</div>}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STOPER / TIMER */}
      {subTab === 'timer' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <Timer className="w-4 h-4" /> {presetLabel}
            </div>
            <div className="font-mono text-5xl sm:text-7xl font-bold tracking-tight">
              {formatTimer(displayTimerMs)}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 w-full">
              <button
                onClick={() => {
                  if (timerMode === 'countdown' && elapsedMs >= presetSeconds * 1000) {
                    setElapsedMs(0);
                    lastBeepSecRef.current = -1;
                  }
                  if (!running && soundEnabled) playBeep(980, 120, 0.16);
                  setRunning((r) => !r);
                }}
                className="min-h-[48px] text-base inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sg-800 hover:bg-sg-700 text-white font-semibold cursor-pointer"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Pauza' : 'Start'}
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setElapsedMs(0);
                  lastBeepSecRef.current = -1;
                }}
                className="min-h-[48px] text-base inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
              <button
                onClick={() => setSoundEnabled((s) => !s)}
                className={`min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl border border-subtle text-xs font-semibold cursor-pointer ${
                  soundEnabled ? 'text-sg-700 dark:text-sg-100' : 'text-muted opacity-60'
                }`}
              >
                <Volume2 className="w-4 h-4" /> {soundEnabled ? 'Dźwięk ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="card p-5 space-y-2.5">
            <h2 className="font-bold text-sm mb-2">Gotowe presety TSF</h2>
            {[
              { label: 'Skrętoskłony SG (60 s)', mode: 'countdown' as const, sec: 60 },
              { label: 'Brzuszki KSP (30 s)', mode: 'countdown' as const, sec: 30 },
              { label: 'Skłon w przód SG (3 s)', mode: 'countdown' as const, sec: 3 },
              { label: 'Wahadłowy KSP (90 s)', mode: 'countdown' as const, sec: 90 },
              { label: 'Stoper: Koperta (SG / KSP)', mode: 'stopwatch' as const, sec: 0 },
              { label: 'Stoper: Bieg 1000 m SG', mode: 'stopwatch' as const, sec: 0 },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => selectPreset(p.label, p.mode, p.sec)}
                className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  presetLabel === p.label
                    ? 'bg-sg-800 text-white'
                    : 'surface-muted hover:opacity-90'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PLAN TRENINGOWY I TECHNIKA */}
      {subTab === 'plan' && (
        <div className="space-y-6">
          <EnvelopeDiagram />

          {/* Kalkulator międzyczasów biegu 1000 m / 600 m */}
          {(() => {
            const parsedTarget = parseMinSecToSeconds(splitTargetText);
            const targetSec = typeof parsedTarget === 'number' && parsedTarget > 0 ? parsedTarget : splitDistance === 1000 ? 265 : 155;
            const paceSecPerKm = (targetSec / splitDistance) * 1000;
            const presets = splitDistance === 1000 ? ['4:10', '4:25', '4:40'] : ['2:25', '2:35', '2:50'];
            const marks = [100, 200, 400, 600, 800, 1000].filter((d) => d <= splitDistance);
            return (
              <section className="card p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-base">Kalkulator międzyczasów biegu ({splitDistance} m)</h2>
                    <p className="text-xs text-secondary mt-0.5">
                      Ustal równe tempo na bieżni i sprawdzaj zegarek co 100–200 m.
                    </p>
                  </div>
                  <div className="flex items-center p-1 rounded-xl surface-muted self-start shrink-0">
                    {([1000, 600] as const).map((dist) => (
                      <button
                        key={dist}
                        onClick={() => {
                          setSplitDistance(dist);
                          setSplitTargetText(dist === 1000 ? '4:25' : '2:35');
                        }}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                          splitDistance === dist
                            ? 'bg-[var(--surface-card)] shadow-xs text-[var(--text-primary)]'
                            : 'text-secondary'
                        }`}
                      >
                        {dist} m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {presets.map((p) => (
                    <button
                      key={p}
                      onClick={() => setSplitTargetText(p)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold cursor-pointer transition ${
                        splitTargetText === p
                          ? 'bg-sg-800 text-white'
                          : 'surface-muted text-secondary hover:opacity-90'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <div className="flex items-center gap-2 ml-auto w-full sm:w-auto">
                    <label className="text-xs text-muted whitespace-nowrap">Cel:</label>
                    <input
                      type="text"
                      inputMode="text"
                      value={splitTargetText}
                      onChange={(e) => setSplitTargetText(e.target.value)}
                      placeholder="np. 4:20"
                      className="w-28 min-h-[40px] px-3 py-1.5 rounded-lg border border-subtle bg-transparent font-mono text-sm"
                    />
                    <span className="text-xs font-mono text-secondary whitespace-nowrap">
                      Tempo: <strong className="text-[var(--text-primary)]">{formatSecondsToMinSec(Math.round(paceSecPerKm))}/km</strong>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                  {marks.map((m) => (
                    <div key={m} className="p-3 rounded-xl surface-muted text-center">
                      <div className="text-[11px] text-muted font-semibold">{m} m</div>
                      <div className="font-mono text-base font-bold mt-0.5">
                        {formatSecondsToMinSec(Math.round((targetSec * m) / splitDistance))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="card p-5 space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sg-700 dark:text-sg-500">
                  Plan A · 9 tygodni (do 8 marca 2027)
                </span>
                <h2 className="font-bold text-lg">Sprint przygotowawczy</h2>
              </div>
              {TRAINING_PLAN_SPRINT.map((w) => (
                <div key={w.phase} className="p-3.5 rounded-xl surface-muted space-y-1.5">
                  <div className="font-semibold text-sm">{w.phase}</div>
                  <div className="text-xs text-muted">{w.focus}</div>
                  <ul className="list-disc list-inside text-xs text-secondary space-y-1 pt-1">
                    {w.sessions.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            <section className="card p-5 space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                  Plan B · 6 miesięcy (do 15/28 czerwca 2027)
                </span>
                <h2 className="font-bold text-lg">Budowa solidnej bazy</h2>
              </div>
              {TRAINING_PLAN_BASE.map((w) => (
                <div key={w.phase} className="p-3.5 rounded-xl surface-muted space-y-1.5">
                  <div className="font-semibold text-sm">{w.phase}</div>
                  <div className="text-xs text-muted">{w.focus}</div>
                  <ul className="list-disc list-inside text-xs text-secondary space-y-1 pt-1">
                    {w.sessions.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </div>

          <section className="card p-5 space-y-4">
            <h2 className="font-bold text-base">Technika i najczęstsze błędy — SG (6 prób)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(SG_TRIAL_META) as SgTrialId[]).map((id) => {
                const m = SG_TRIAL_META[id];
                return (
                  <div key={id} className="p-4 rounded-xl border border-subtle space-y-2">
                    <div className="font-semibold text-sm">{m.shortName}</div>
                    <p className="text-xs text-secondary">{m.technique}</p>
                    <ul className="list-disc list-inside text-xs text-amber-600 dark:text-amber-500 space-y-0.5">
                      {m.mistakes.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card p-5 space-y-4">
            <h2 className="font-bold text-base">Technika i najczęstsze błędy — Policja / KSP (4 próby)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(POLICJA_NORMS) as PolicjaTrialId[]).map((id) => {
                const m = POLICJA_NORMS[id];
                return (
                  <div key={id} className="p-4 rounded-xl border border-subtle space-y-2">
                    <div className="font-semibold text-sm">{m.shortName}</div>
                    <p className="text-xs text-secondary">{m.technique}</p>
                    <ul className="list-disc list-inside text-xs text-amber-600 dark:text-amber-500 space-y-0.5">
                      {m.mistakes.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* DZIENNIK & WYKRESY */}
      {subTab === 'history' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="font-bold text-sm mb-3">Progres SG (suma ocen / 30)</h3>
              {sgChartData.length === 0 ? (
                <p className="text-xs text-muted py-8 text-center">Zapisz pierwszy pomiar SG w zakładce Kalkulator.</p>
              ) : (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sgChartData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="date" fontSize={12} />
                      <YAxis domain={[0, 30]} fontSize={12} />
                      <ReferenceLine y={15} stroke="#C9973E" strokeDasharray="4 4" label="Min 15" />
                      <Tooltip />
                      <Line type="monotone" dataKey="pkt" stroke="#2D6A4F" strokeWidth={2.5} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="card p-5">
              <h3 className="font-bold text-sm mb-3">Progres Policja / KSP (pkt / 60)</h3>
              {polChartData.length === 0 ? (
                <p className="text-xs text-muted py-8 text-center">Zapisz pierwszy pomiar KSP w zakładce Kalkulator.</p>
              ) : (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={polChartData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="date" fontSize={12} />
                      <YAxis domain={[0, 60]} fontSize={12} />
                      <ReferenceLine y={32} stroke="#C9973E" strokeDasharray="4 4" label="Min 32" />
                      <Tooltip />
                      <Line type="monotone" dataKey="pkt" stroke="#1E4E79" strokeWidth={2.5} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="font-bold text-sm mb-3">Zapisane pomiary ({state.fitnessLogs.length})</h3>
            {state.fitnessLogs.length === 0 ? (
              <p className="text-xs text-muted">Brak wpisów.</p>
            ) : (
              <div className="divide-y divide-[var(--surface-border)]">
                {[...state.fitnessLogs].reverse().map((l) => (
                  <div key={l.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted">{l.date}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            l.formation === 'sg'
                              ? 'bg-sg-100 text-sg-800'
                              : 'bg-pol-100 text-pol-800'
                          }`}
                        >
                          {l.formation === 'sg' ? 'SG' : 'KSP'}
                        </span>
                        <span className="font-semibold font-mono">
                          {l.formation === 'sg'
                            ? `${l.sgTotal}/30 (${l.sgRecruitmentPoints ?? 0} pkt rekr.)`
                            : `${l.polTotal}/60 (${l.polPassed ? 'Zdany' : 'Do poprawy'})`}
                        </span>
                      </div>
                      {l.notes && <div className="text-xs text-secondary mt-0.5">{l.notes}</div>}
                    </div>
                    <button
                      onClick={() => onDeleteLog(l.id)}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-muted hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
