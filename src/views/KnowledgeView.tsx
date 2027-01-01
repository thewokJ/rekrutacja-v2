import { Exercises } from '../components/Exercises';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Flame,
  Info,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CATEGORY_LABELS,
  OFFICIAL_POL_COUNT,
  OFFICIAL_SG_COUNT,
  OFFICIAL_SG_RAW_COUNT,
  POLICJA_OFFICIAL_SOURCE_NOTE,
  STARTER_COUNT,
  STARTER_QUESTIONS,
  TOTAL_DEFAULT_COUNT,
  getQuestionSourceGroup,
  loadPolicjaOfficialQuestions,
  loadSgOfficialQuestions,
  type QuestionSourceGroup,
} from '../data/knowledgeQuestions';
import { todayIsoDate } from '../lib/scheduleGenerator';
import { calculateStreak, getDueQuestionIds, prioritizeErrors } from '../lib/spacedRepetition';
import { downloadJsonFile } from '../lib/storage';
import type {
  AppState,
  QuestionCategory,
  QuizAttempt,
  QuizQuestion,
  SingleFormation,
} from '../types/app';

interface KnowledgeViewProps {
  state: AppState;
  onAddAttempt: (attempt: QuizAttempt) => void;
  onUpdateFlashcard: (questionId: string, known: boolean, countedInQuiz?:boolean) => void;
  onAddCustomQuestion: (q: QuizQuestion) => void;
  onDeleteCustomQuestion: (id: string) => void;
  onImportQuestions: (qs: QuizQuestion[]) => void;
  quickSessionToken?: number;
}

type SubTab = 'exercises' | 'exam' | 'study' | 'manage';
type ExamSourceScope = 'all' | 'official';
type StudySourceFilter = 'all' | QuestionSourceGroup;

const SOURCE_BADGE_LABELS: Record<QuestionSourceGroup, string> = {
  official_sg: 'Oficjalne SG',
  official_pol: 'Akademia Policji 2025',
  starter: 'Startowe',
  custom: 'Własne',
};

const SOURCE_BADGE_CLASSES: Record<QuestionSourceGroup, string> = {
  official_sg: 'bg-sg-100 text-sg-800 dark:bg-sg-600/30 dark:text-sg-100',
  official_pol: 'bg-pol-100 text-pol-800 dark:bg-pol-800/40 dark:text-pol-100',
  starter: 'surface-muted text-secondary',
  custom: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function KnowledgeView({
  state,
  onAddAttempt,
  onUpdateFlashcard,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
  onImportQuestions,
  quickSessionToken = 0,
}: KnowledgeViewProps) {
  const [subTab, setSubTab] = useState<SubTab>('exam');
  const [examFormation, setExamFormation] = useState<SingleFormation>(
    state.profile.activeFormation === 'policja' ? 'policja' : 'sg'
  );
  const [examSourceScope, setExamSourceScope] = useState<ExamSourceScope>('all');
  const [categoryFilter, setCategoryFilter] = useState<QuestionCategory | 'all' | 'review'>('all');
  const [sourceFilter, setSourceFilter] = useState<StudySourceFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Lazy-loaded official banks
  const [sgOfficialLoaded, setSgOfficialLoaded] = useState<QuizQuestion[]>([]);
  const [polOfficialLoaded, setPolOfficialLoaded] = useState<QuizQuestion[]>([]);
  const [banksLoading, setBanksLoading] = useState(true);
  const handledQuickTokenRef = useRef(0);

  useEffect(() => {
    let active = true;
    setBanksLoading(true);
    Promise.all([loadSgOfficialQuestions(), loadPolicjaOfficialQuestions()])
      .then(([sgQs, polQs]) => {
        if (!active) return;
        setSgOfficialLoaded(sgQs);
        setPolOfficialLoaded(polQs);
      })
      .finally(() => {
        if (active) setBanksLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Exam session state
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [examMode, setExamMode] = useState<'exam' | 'review'>('exam');
  const [finishedAttempt, setFinishedAttempt] = useState<QuizAttempt | null>(null);
  const startedAtRef = useRef<number>(0);

  // Study / Flashcards
  const [studyIndex, setStudyIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Custom question form
  const [newQForm, setNewQForm] = useState({
    formation: 'sg' as 'sg' | 'policja' | 'both',
    category: 'sg_aktualia' as QuestionCategory,
    question: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0 as 0 | 1 | 2 | 3,
    explanation: '',
    source: '',
  });
  const [importMsg, setImportMsg] = useState('');

  const allQuestions = useMemo(
    () => [
      ...STARTER_QUESTIONS,
      ...sgOfficialLoaded,
      ...polOfficialLoaded,
      ...state.customQuestions,
    ],
    [sgOfficialLoaded, polOfficialLoaded, state.customQuestions]
  );

  const todayIso = todayIsoDate();
  const streak = useMemo(
    () => calculateStreak(state.studyLog, todayIso),
    [state.studyLog, todayIso]
  );
  const dueIds = useMemo(
    () => getDueQuestionIds(allQuestions.map((q) => q.id), state.flashcards, todayIso),
    [allQuestions, state.flashcards, todayIso]
  );

  const sgPool = useMemo(
    () => allQuestions.filter((q) => q.formation === 'sg' || q.formation === 'both'),
    [allQuestions]
  );
  const polPool = useMemo(
    () => allQuestions.filter((q) => q.formation === 'policja' || q.formation === 'both'),
    [allQuestions]
  );
  const sgOfficialPool = useMemo(
    () => allQuestions.filter((q) => getQuestionSourceGroup(q) === 'official_sg'),
    [allQuestions]
  );
  const polOfficialPool = useMemo(
    () => allQuestions.filter((q) => getQuestionSourceGroup(q) === 'official_pol'),
    [allQuestions]
  );

  const sgExamPool = examSourceScope === 'official' ? sgOfficialPool : sgPool;
  const polExamPool = examSourceScope === 'official' ? polOfficialPool : polPool;

  const studyPool = useMemo(() => {
    let base: QuizQuestion[];
    if (sourceFilter === 'all') {
      base =
        state.profile.activeFormation === 'sg'
          ? sgPool
          : state.profile.activeFormation === 'policja'
            ? polPool
            : allQuestions;
    } else {
      base = allQuestions.filter((q) => getQuestionSourceGroup(q) === sourceFilter);
    }

    if (categoryFilter === 'review') {
      base = base.filter((q) => state.flashcards[q.id]?.needsReview);
    } else if (categoryFilter !== 'all') {
      base = base.filter((q) => q.category === categoryFilter);
    }

    const qLower = searchQuery.trim().toLowerCase();
    if (qLower) {
      base = base.filter(
        (q) =>
          q.question.toLowerCase().includes(qLower) ||
          q.options.some((o) => o.toLowerCase().includes(qLower)) ||
          q.explanation.toLowerCase().includes(qLower) ||
          (q.source?.toLowerCase().includes(qLower) ?? false)
      );
    }

    return base;
  }, [
    allQuestions,
    sgPool,
    polPool,
    state.profile.activeFormation,
    sourceFilter,
    categoryFilter,
    searchQuery,
    state.flashcards,
  ]);

  useEffect(() => {
    setStudyIndex(0);
    setRevealed(false);
  }, [categoryFilter, sourceFilter, searchQuery, state.profile.activeFormation]);

  const finishExam = (qs: QuizQuestion[], currentAnswers: Record<string, number>) => {
    let score = 0;
    const wrongQuestionIds: string[] = [];
    const categoryBreakdown: Record<string, { correct: number; total: number }> = {};

    for (const q of qs) {
      const cat = categoryBreakdown[q.category] ?? { correct: 0, total: 0 };
      cat.total += 1;
      if (currentAnswers[q.id] === q.correctIndex) {
        score += 1;
        cat.correct += 1;
      } else {
        wrongQuestionIds.push(q.id);
      }
      categoryBreakdown[q.category] = cat;
    }

    const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const passed = examFormation === 'sg' && examMode === 'exam' ? score >= 6 : null;

    const attempt: QuizAttempt = {
      id: `qa-${Date.now()}`,
      date: new Date().toISOString(),
      formation: examFormation,
      mode: examMode,
      score,
      total: qs.length,
      durationSec,
      passed,
      wrongQuestionIds,
      categoryBreakdown,
    };
    onAddAttempt(attempt);
    for(const q of qs){
      const correct=currentAnswers[q.id]===q.correctIndex;
      if(!correct||examMode==='review')onUpdateFlashcard(q.id,correct,true);
    }
    setFinishedAttempt(attempt);
  };

  useEffect(() => {
    if (!examQuestions || finishedAttempt || timeLeft <= 0) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examQuestions, finishedAttempt, timeLeft]);

  useEffect(() => {
    if (examQuestions && !finishedAttempt && timeLeft === 0) {
      finishExam(examQuestions, answers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const startExam = (formation: SingleFormation, mode: 'exam' | 'review' = 'exam') => {
    setExamFormation(formation);
    setExamMode(mode);
    const pool = formation === 'sg' ? sgExamPool : polExamPool;
    const selectedPool =
      mode === 'review' ? pool.filter((q) => state.flashcards[q.id]?.needsReview) : pool;
    const targetCount =
      mode === 'review'
        ? Math.min(selectedPool.length, 20)
        : formation === 'sg'
          ? Math.min(10, selectedPool.length)
          : Math.min(40, selectedPool.length);
    const mixed=shuffle(selectedPool);
    const picked=(mode==='review'?prioritizeErrors(mixed,state.quizAttempts):mixed).slice(0,targetCount);
    if (picked.length === 0) return;

    setExamQuestions(picked);
    setAnswers({});
    setCurrentIdx(0);
    setFinishedAttempt(null);
    setTimeLeft(formation === 'sg' ? 15 * 60 : Math.round((picked.length / 40) * 40 * 60));
    startedAtRef.current = Date.now();
  };

  const startQuickDueSession = (daily=false) => {
    const formation: SingleFormation =
      state.profile.activeFormation === 'policja' ? 'policja' : 'sg';
    const basePool =
      state.profile.activeFormation === 'sg'
        ? sgPool
        : state.profile.activeFormation === 'policja'
          ? polPool
          : allQuestions;
    const baseMap = new Map(basePool.map((q) => [q.id, q]));
    const dueFromPool = getDueQuestionIds(
      basePool.map((q) => q.id),
      state.flashcards,
      todayIso
    )
      .map((id) => baseMap.get(id))
      .filter((q): q is QuizQuestion => Boolean(q));

    const size=daily?20:10;
    const picked = prioritizeErrors(dueFromPool,state.quizAttempts).slice(0,size);
    const pickedIds = new Set(picked.map(q=>q.id));
    if (picked.length < size) {
      const filler = shuffle(basePool.filter((q) => !pickedIds.has(q.id))).slice(0, size - picked.length);
      picked.push(...filler);
    }
    if (picked.length === 0) return;

    setSubTab('exam');
    setExamFormation(formation);
    setExamMode('review');
    setExamQuestions(picked);
    setAnswers({});
    setCurrentIdx(0);
    setFinishedAttempt(null);
    setTimeLeft((daily?15:5) * 60);
    startedAtRef.current = Date.now();
  };

  useEffect(() => {
    if (!banksLoading && quickSessionToken > 0 && quickSessionToken !== handledQuickTokenRef.current) {
      handledQuickTokenRef.current = quickSessionToken;
      startQuickDueSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickSessionToken, banksLoading]);

  const chartData = state.quizAttempts.slice(-12).map((a, idx) => ({
    name: `#${idx + 1}`,
    pct: a.total > 0 ? Math.round((a.score / a.total) * 100) : 0,
    formacja: a.formation === 'sg' ? 'SG' : 'KSP',
  }));

  const categoryChartData = useMemo(() => {
    const totals: Record<string, { correct: number; total: number }> = {};
    for (const a of state.quizAttempts) {
      for (const [cat, stats] of Object.entries(a.categoryBreakdown ?? {})) {
        const cur = totals[cat] ?? { correct: 0, total: 0 };
        cur.correct += stats.correct;
        cur.total += stats.total;
        totals[cat] = cur;
      }
    }
    return (Object.keys(CATEGORY_LABELS) as QuestionCategory[])
      .filter((cat) => (totals[cat]?.total ?? 0) > 0)
      .map((cat) => {
        const st = totals[cat];
        const pct = Math.round((st.correct / st.total) * 100);
        const shortLabel = CATEGORY_LABELS[cat]
          .replace('SG · ', 'SG: ')
          .replace('Policja · ', 'KSP: ')
          .replace('Ustrój RP i Konstytucja', 'Ustrój RP');
        return {
          cat,
          label: shortLabel,
          pct,
          detail: `${st.correct}/${st.total}`,
        };
      });
  }, [state.quizAttempts]);

  const formatClock = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const reviewCount = allQuestions.filter((q) => state.flashcards[q.id]?.needsReview).length;

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQForm.question.trim() || !newQForm.opt0.trim() || !newQForm.opt1.trim()) return;
    const q: QuizQuestion = {
      id: `custom-${Date.now()}`,
      formation: newQForm.formation,
      category: newQForm.category,
      question: newQForm.question.trim(),
      options: [
        newQForm.opt0.trim(),
        newQForm.opt1.trim(),
        newQForm.opt2.trim() || '—',
        newQForm.opt3.trim() || '—',
      ],
      correctIndex: newQForm.correctIndex,
      explanation: newQForm.explanation.trim() || 'Pytanie własne.',
      source: newQForm.source.trim() || 'Notatki własne',
      isCustom: true,
    };
    onAddCustomQuestion(q);
    setNewQForm({
      ...newQForm,
      question: '',
      opt0: '',
      opt1: '',
      opt2: '',
      opt3: '',
      explanation: '',
      source: '',
    });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        setImportMsg('Plik musi zawierać tablicę JSON z pytaniami.');
        return;
      }
      const valid: QuizQuestion[] = parsed
        .filter((item) => item && typeof item.question === 'string' && Array.isArray(item.options) && item.options.length === 4)
        .map((item, idx) => ({
          id: `imp-${Date.now()}-${idx}`,
          formation: item.formation === 'policja' || item.formation === 'both' ? item.formation : 'sg',
          category: item.category && item.category in CATEGORY_LABELS ? item.category : 'sg_aktualia',
          question: item.question,
          options: item.options as [string, string, string, string],
          correctIndex: [0, 1, 2, 3].includes(item.correctIndex) ? item.correctIndex : 0,
          explanation: typeof item.explanation === 'string' ? item.explanation : '',
          source: typeof item.source === 'string' ? item.source : 'Import JSON',
          isCustom: true,
        }));
      onImportQuestions(valid);
      setImportMsg(`Zaimportowano ${valid.length} pytań.`);
    } catch {
      setImportMsg('Błąd odczytu pliku JSON.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight flex flex-wrap items-center gap-2.5">
            <span>Test wiedzy</span>
            {(streak.current > 0 || streak.todayCount > 0) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 text-xs font-semibold">
                <Flame className="w-3.5 h-3.5" /> {streak.current} d · dziś {streak.todayCount}
              </span>
            )}
            {banksLoading && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full surface-muted text-[11px] font-medium text-muted">
                <Loader2 className="w-3 h-3 animate-spin" /> Ładowanie pełnej bazy…
              </span>
            )}
          </h1>
          <p className="text-sm text-secondary mt-1">
            Baza: <strong>{TOTAL_DEFAULT_COUNT + state.customQuestions.length}</strong> pytań (SG:{' '}
            <strong>{sgPool.length}</strong> · KSP: <strong>{polPool.length}</strong>)
            {reviewCount > 0 && (
              <>
                {' '}· Do powtórki: <strong className="text-amber-600">{reviewCount}</strong>
              </>
            )}
            {dueIds.length > 0 && (
              <>
                {' '}· SRS dziś: <strong className="text-sg-700 dark:text-sg-500">{dueIds.length}</strong>
              </>
            )}
          </p>
          <details className="text-xs text-muted mt-2"><summary className="cursor-pointer">Źródła pytań</summary>
            Pytania startowe <strong>{STARTER_COUNT}</strong> · oficjalne SG{' '}
            <strong>{OFFICIAL_SG_COUNT}</strong>
            {OFFICIAL_SG_RAW_COUNT > OFFICIAL_SG_COUNT
              ? ` (z ${OFFICIAL_SG_RAW_COUNT} po usunięciu duplikatów)`
              : ''}{' '}
            · Akademia Policji 2025 <strong>{OFFICIAL_POL_COUNT}</strong>
            {state.customQuestions.length > 0 && (
              <>
                {' '}· własne <strong>{state.customQuestions.length}</strong>
              </>
            )}
          </details>
        </div>

        <div className="sections">
          {(
            [
              { id: 'exam', label: 'Symulator' },
              { id: 'study', label: 'Fiszki / Nauka' },
              {id:'exercises',label:'Języki i refleks'},
              { id: 'manage', label: 'Własne pytania' },
            ] as { id: SubTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              aria-pressed={subTab === t.id}
              onClick={() => setSubTab(t.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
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

      {subTab==='exercises'&&<Exercises/>}
      {subTab === 'exam' && (
        <div className="space-y-6">
          {!examQuestions && (
            <>
              <section className="card p-4 space-y-2">
                <button disabled={banksLoading} className="min-h-[44px] bg-sg-800 text-white px-4 rounded-xl" onClick={()=>startQuickDueSession(true)}>Nauka na dziś · 15 minut</button>
                <p className="text-sm text-secondary">Do 20 pytań. Najpierw zaległe powtórki z najczęstszymi błędami z ostatnich 20 sesji, potem losowe pytania.</p>
              </section>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                <button
                  onClick={()=>startQuickDueSession()}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer transition shrink-0 self-start sm:self-auto"
                >
                  <Zap className="w-4 h-4 shrink-0" /> Szybka sesja 5 min (10 pytań
                  {dueIds.length > 0 ? ` · ${dueIds.length} SRS` : ''})
                </button>
                <div className="flex items-center flex-nowrap p-1 rounded-xl surface-muted max-w-full overflow-x-auto no-scrollbar self-start sm:self-auto">
                  {(
                    [
                      { id: 'all', label: `Pełna baza (${TOTAL_DEFAULT_COUNT + state.customQuestions.length})` },
                      {
                        id: 'official',
                        label: `Tylko oficjalna baza (${OFFICIAL_SG_COUNT + OFFICIAL_POL_COUNT})`,
                      },
                    ] as { id: ExamSourceScope; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setExamSourceScope(opt.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                        examSourceScope === opt.id
                          ? 'bg-[var(--surface-card)] shadow-xs text-[var(--text-primary)]'
                          : 'text-secondary hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="card p-4 sm:p-5 border-t-4 border-t-sg-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-sg-700 dark:text-sg-500">
                      Straż Graniczna
                    </span>
                    <span className="text-xs font-mono text-muted">
                      10 pytań · 15 min · pula {sgExamPool.length}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold">Symulacja testu wiedzy SG</h2>
                  <p className="text-sm text-secondary">
                    Dokładnie jak na egzaminie: 10 pytań zamkniętych (prawo, SG, wiedza ogólna/aktualia).
                    Próg zaliczenia: <strong>min. 6 / 10 pkt</strong> (brak punktów ujemnych).
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      onClick={() => startExam('sg', 'exam')}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sg-800 hover:bg-sg-700 text-white text-sm font-semibold cursor-pointer transition"
                    >
                      <Play className="w-4 h-4" /> Start SG (10 pytań)
                    </button>
                    {sgExamPool.some((q) => state.flashcards[q.id]?.needsReview) && (
                      <button
                        onClick={() => startExam('sg', 'review')}
                        className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] text-xs font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Powtórz błędne
                      </button>
                    )}
                  </div>
                </div>

                <div className="card p-4 sm:p-5 border-t-4 border-t-pol-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-pol-800 dark:text-pol-100">
                      Policja (KSP)
                    </span>
                    <span className="text-xs font-mono text-muted">
                      {Math.min(40, polExamPool.length)} pytań · 40 min · pula {polExamPool.length}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold">Symulacja testu wiedzy Policji</h2>
                  <p className="text-sm text-secondary">
                    Ustawa o Policji, KK/KPK/KW, PRD i ustrój RP. Na oficjalnym egzaminie jest 40 pytań w 40 min
                    (brak progu — wynik liczy się do rankingu). Baza obejmuje wszystkie {OFFICIAL_POL_COUNT}{' '}
                    pytań z <code>pytania2025.pdf</code>.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      onClick={() => startExam('policja', 'exam')}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-pol-800 hover:bg-pol-700 text-white text-sm font-semibold cursor-pointer transition"
                    >
                      <Play className="w-4 h-4" /> Start KSP ({Math.min(40, polExamPool.length)} pytań)
                    </button>
                    {polExamPool.some((q) => state.flashcards[q.id]?.needsReview) && (
                      <button
                        onClick={() => startExam('policja', 'review')}
                        className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] text-xs font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Powtórz błędne
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-subtle surface-muted text-xs text-secondary leading-relaxed">
                <Info className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--text-primary)]">Uwaga o kluczach odpowiedzi:</strong>{' '}
                  {POLICJA_OFFICIAL_SOURCE_NOTE} Strona SG (strazgraniczna.pl) również nie zaznacza
                  poprawnych odpowiedzi — klucze zweryfikowano na podstawie przepisów prawa (przy pytaniach
                  o osoby pełniące funkcje publiczne warto sprawdzić stan bieżący).
                </span>
              </div>
            </>
          )}

          {/* Active Exam */}
          {examQuestions && !finishedAttempt && (
            <div className="card p-4 sm:p-6 space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pb-3.5 sm:pb-4 border-b border-subtle">
                <div className="text-sm font-semibold min-w-0">
                  Pytanie <span className="font-mono">{currentIdx + 1}</span> / {examQuestions.length}
                  <span className="block sm:inline sm:ml-2 text-xs text-muted font-normal">
                    ({CATEGORY_LABELS[examQuestions[currentIdx].category]})
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold px-3 py-1.5 rounded-lg min-h-[40px] ${
                      timeLeft < 60
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200'
                        : 'surface-muted'
                    }`}
                  >
                    <Clock className="w-4 h-4" /> {formatClock(timeLeft)}
                  </span>
                  <button
                    onClick={() => finishExam(examQuestions, answers)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-sg-800 text-white text-xs font-semibold hover:bg-sg-700 cursor-pointer whitespace-nowrap"
                  >
                    Zakończ test
                  </button>
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-semibold leading-snug">
                {examQuestions[currentIdx].question}
              </h3>

              <div className="space-y-2.5">
                {examQuestions[currentIdx].options.map((opt, oi) => {
                  const qId = examQuestions[currentIdx].id;
                  const selected = answers[qId] === oi;
                  return (
                    <button
                      key={oi}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qId]: oi }))}
                      className={`w-full min-h-[48px] text-left p-3.5 sm:p-4 rounded-xl border text-sm transition cursor-pointer flex items-start gap-3 ${
                        selected
                          ? 'border-sg-700 bg-sg-50 dark:bg-sg-800/40 font-medium'
                          : 'border-subtle hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                          selected
                            ? 'bg-sg-800 text-white'
                            : 'surface-muted text-secondary'
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="min-w-0 leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-subtle">
                <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible no-scrollbar gap-1.5 pb-1 sm:pb-0 w-full sm:w-auto max-w-full">
                  {examQuestions.map((q, idx) => (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`w-9 h-9 sm:w-7 sm:h-7 rounded-md text-xs font-mono font-semibold cursor-pointer shrink-0 ${
                        idx === currentIdx
                          ? 'bg-sg-800 text-white'
                          : answers[q.id] !== undefined
                            ? 'bg-sg-100 text-sg-800 dark:bg-sg-600/30 dark:text-sg-100'
                            : 'surface-muted text-muted'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 w-full sm:w-auto shrink-0">
                  <button
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[44px] flex-1 sm:flex-none px-3.5 py-2 rounded-xl border border-subtle text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Poprzednie
                  </button>
                  {currentIdx < examQuestions.length - 1 ? (
                    <button
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl bg-sg-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Następne
                    </button>
                  ) : (
                    <button
                      onClick={() => finishExam(examQuestions, answers)}
                      className="min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Oddaj test
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Exam Results */}
          {examQuestions && finishedAttempt && (
            <div className="space-y-4 sm:space-y-5">
              <div className="card p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Wynik testu · {finishedAttempt.formation === 'sg' ? 'Straż Graniczna' : 'Policja (KSP)'}
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold mt-1">
                    {finishedAttempt.score} / {finishedAttempt.total} pkt (
                    {Math.round((finishedAttempt.score / finishedAttempt.total) * 100)}%)
                  </div>
                  <div className="text-sm mt-1">
                    {finishedAttempt.passed === true && (
                      <span className="text-sg-700 dark:text-sg-500 font-semibold">
                        Zaliczony! (próg SG: 6/10)
                      </span>
                    )}
                    {finishedAttempt.passed === false && (
                      <span className="text-red-600 font-semibold">
                        Poniżej progu 6/10 — błędne pytania dodano do powtórki.
                      </span>
                    )}
                    {finishedAttempt.passed === null && (
                      <span className="text-secondary">
                        Czas: {formatClock(finishedAttempt.durationSec)} ·{' '}
                        {finishedAttempt.formation === 'policja' && finishedAttempt.mode === 'exam'
                          ? 'Symulacja KSP bez progu zaliczenia.'
                          : 'Powtórka treningowa bez progu zaliczenia.'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => startExam(finishedAttempt.formation, 'exam')}
                    className="min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl bg-sg-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    Nowa próba
                  </button>
                  <button
                    onClick={() => {
                      setExamQuestions(null);
                      setFinishedAttempt(null);
                    }}
                    className="min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl border border-subtle text-sm font-semibold cursor-pointer"
                  >
                    Wróć
                  </button>
                </div>
              </div>

              <div className="card p-5 space-y-4">
                <h3 className="font-bold text-base">Omówienie odpowiedzi</h3>
                {examQuestions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const ok = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border ${
                        ok
                          ? 'border-sg-500/40 bg-sg-50/70 dark:bg-sg-800/20'
                          : 'border-red-400/40 bg-red-50/60 dark:bg-red-900/15'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {ok ? (
                          <CheckCircle2 className="w-4 h-4 text-sg-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1 text-sm">
                          <div className="font-semibold">
                            {idx + 1}. {q.question}
                          </div>
                          {!ok && (
                            <div className="text-xs text-red-700 dark:text-red-300">
                              Twoja odpowiedź: {chosen !== undefined ? q.options[chosen] : 'brak'}
                            </div>
                          )}
                          <div className="text-xs text-sg-800 dark:text-sg-100 font-medium">
                            Poprawna: {q.options[q.correctIndex]}
                          </div>
                          <div className="text-xs text-secondary">{q.explanation}</div>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                SOURCE_BADGE_CLASSES[getQuestionSourceGroup(q)]
                              }`}
                            >
                              {SOURCE_BADGE_LABELS[getQuestionSourceGroup(q)]}
                            </span>
                            {q.source && <span className="text-[11px] text-muted">{q.source}</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* History & Category Charts */}
          {chartData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div className="card p-4 sm:p-5">
                <h3 className="font-bold text-sm mb-4">Historia wyników (% poprawnych odpowiedzi)</h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="name" fontSize={12} />
                      <YAxis domain={[0, 100]} fontSize={12} unit="%" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="pct"
                        name="Wynik %"
                        stroke="#2D6A4F"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {categoryChartData.length > 0 && (
                <div className="card p-4 sm:p-5">
                  <h3 className="font-bold text-sm mb-4">Skuteczność po kategoriach (%)</h3>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryChartData} layout="vertical" margin={{ left: 10, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} fontSize={11} unit="%" />
                        <YAxis type="category" dataKey="label" width={125} fontSize={11} />
                        <Tooltip
                          formatter={(val: unknown, _name: unknown, item: { payload?: { detail?: string } }) => [
                            `${val}% (${item?.payload?.detail ?? ''})`,
                            'Skuteczność',
                          ]}
                        />
                        <Bar dataKey="pct" radius={[0, 6, 6, 0]}>
                          {categoryChartData.map((entry) => (
                            <Cell
                              key={entry.cat}
                              fill={
                                entry.pct >= 75
                                  ? '#2D6A4F'
                                  : entry.pct >= 55
                                    ? '#C9973E'
                                    : '#DC2626'
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* FISZKI / NAUKA */}
      {subTab === 'study' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Szukaj w pytaniach, odpowiedziach lub podstawie prawnej..."
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-subtle bg-[var(--surface-card)] text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Wyczyść wyszukiwanie"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center flex-nowrap p-1 rounded-xl surface-muted self-start max-w-full overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', label: 'Wszystkie' },
                  { id: 'official_sg', label: `Oficjalne SG (${OFFICIAL_SG_COUNT})` },
                  { id: 'official_pol', label: `Akademia Policji 2025 (${OFFICIAL_POL_COUNT})` },
                  { id: 'starter', label: `Startowe (${STARTER_COUNT})` },
                  ...(state.customQuestions.length > 0
                    ? [{ id: 'custom' as const, label: `Własne (${state.customQuestions.length})` }]
                    : []),
                ] as { id: StudySourceFilter; label: string }[]
              ).map((src) => (
                <button
                  key={src.id}
                  onClick={() => setSourceFilter(src.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    sourceFilter === src.id
                      ? 'bg-[var(--surface-card)] shadow-xs text-[var(--text-primary)]'
                      : 'text-secondary hover:text-[var(--text-primary)]'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-nowrap overflow-x-auto max-w-full no-scrollbar gap-2 pb-1">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                categoryFilter === 'all' ? 'bg-sg-800 text-white' : 'surface-muted text-secondary'
              }`}
            >
              Wszystkie kategorie
            </button>
            <button
              onClick={() => setCategoryFilter('review')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                categoryFilter === 'review' ? 'bg-amber-600 text-white' : 'surface-muted text-secondary'
              }`}
            >
              Do powtórki ({reviewCount})
            </button>
            {(Object.keys(CATEGORY_LABELS) as QuestionCategory[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  categoryFilter === cat ? 'bg-sg-800 text-white' : 'surface-muted text-secondary'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {(sourceFilter === 'official_pol' ||
            (sourceFilter === 'all' && state.profile.activeFormation !== 'sg')) && (
            <div className="flex items-start gap-2 px-3 py-2 rounded-lg border border-subtle surface-muted text-[11px] text-secondary max-w-3xl">
              <Info className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
              <span>{POLICJA_OFFICIAL_SOURCE_NOTE}</span>
            </div>
          )}

          {studyPool.length === 0 ? (
            <div className="card p-8 text-center text-sm text-secondary space-y-2">
              <div>Brak fiszek pasujących do wybranych filtrów.</div>
              {(searchQuery || sourceFilter !== 'all' || categoryFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSourceFilter('all');
                    setCategoryFilter('all');
                  }}
                  className="text-xs font-semibold text-sg-700 dark:text-sg-500 hover:underline cursor-pointer"
                >
                  Resetuj filtry
                </button>
              )}
            </div>
          ) : (
            (() => {
              const safeIdx = studyIndex % studyPool.length;
              const card = studyPool[safeIdx];
              const srcGroup = getQuestionSourceGroup(card);
              return (
                <div className="card p-4 sm:p-6 space-y-4 sm:space-y-5 max-w-3xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{CATEGORY_LABELS[card.category]}</span>
                      <span
                        className={`px-2 py-0.5 rounded font-semibold text-[11px] ${SOURCE_BADGE_CLASSES[srcGroup]}`}
                      >
                        {SOURCE_BADGE_LABELS[srcGroup]}
                      </span>
                    </div>
                    <span className="font-mono">
                      {safeIdx + 1} / {studyPool.length}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold leading-snug">{card.question}</h2>
                  <ul className="space-y-1.5 text-sm text-secondary">
                    {card.options.map((opt, idx) => (
                      <li
                        key={idx}
                        className={`px-3 py-2.5 rounded-lg ${
                          revealed && idx === card.correctIndex
                            ? 'bg-sg-100 text-sg-900 dark:bg-sg-600/35 dark:text-sg-100 font-semibold'
                            : 'surface-muted'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </li>
                    ))}
                  </ul>

                  {revealed ? (
                    <div className="p-3.5 sm:p-4 rounded-xl bg-sg-50 dark:bg-sg-800/25 border border-sg-500/30 text-sm space-y-1">
                      <div className="font-semibold text-sg-800 dark:text-sg-100">
                        Odpowiedź: {card.options[card.correctIndex]}
                      </div>
                      <p className="text-secondary">{card.explanation}</p>
                      {card.source && <p className="text-xs text-muted">Podstawa: {card.source}</p>}
                    </div>
                  ) : (
                    <button
                      onClick={() => setRevealed(true)}
                      className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-sg-800 text-white text-sm font-semibold cursor-pointer"
                    >
                      Pokaż odpowiedź i wyjaśnienie
                    </button>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-3 border-t border-subtle">
                    <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => {
                          onUpdateFlashcard(card.id, false);
                          setRevealed(false);
                          setStudyIndex((i) => (i + 1) % studyPool.length);
                        }}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl border border-amber-500/50 text-amber-600 text-xs font-semibold cursor-pointer inline-flex items-center justify-center"
                      >
                        Powtórz później
                      </button>
                      <button
                        onClick={() => {
                          onUpdateFlashcard(card.id, true);
                          setRevealed(false);
                          setStudyIndex((i) => (i + 1) % studyPool.length);
                        }}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sg-600 text-white text-xs font-semibold cursor-pointer inline-flex items-center justify-center"
                      >
                        Znam! Następna
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => {
                          setRevealed(false);
                          setStudyIndex((i) => (i - 1 + studyPool.length) % studyPool.length);
                        }}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-subtle text-xs font-semibold text-secondary hover:bg-[var(--surface-muted)] cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" /> Poprzednia
                      </button>
                      <button
                        onClick={() => {
                          setRevealed(false);
                          setStudyIndex((i) => (i + 1) % studyPool.length);
                        }}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-subtle text-xs font-semibold text-secondary hover:bg-[var(--surface-muted)] cursor-pointer"
                      >
                        Następna <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* WŁASNE PYTANIA / IMPORT */}
      {subTab === 'manage' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddQuestion} className="card p-4 sm:p-5 space-y-3">
            <h2 className="font-bold text-base">Dodaj własne pytanie (np. aktualia 2027 / Szczytno)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={newQForm.formation}
                onChange={(e) => setNewQForm({ ...newQForm, formation: e.target.value as 'sg' | 'policja' | 'both' })}
                className="min-h-[44px] w-full px-3 py-2 rounded-lg border border-subtle bg-transparent text-sm"
              >
                <option value="sg">Straż Graniczna</option>
                <option value="policja">Policja (KSP)</option>
                <option value="both">Obie formacje</option>
              </select>
              <select
                value={newQForm.category}
                onChange={(e) => setNewQForm({ ...newQForm, category: e.target.value as QuestionCategory })}
                className="min-h-[44px] w-full px-3 py-2 rounded-lg border border-subtle bg-transparent text-sm"
              >
                {(Object.keys(CATEGORY_LABELS) as QuestionCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Treść pytania..."
              value={newQForm.question}
              onChange={(e) => setNewQForm({ ...newQForm, question: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-subtle bg-transparent text-sm"
            />
            {(['opt0', 'opt1', 'opt2', 'opt3'] as const).map((k, idx) => (
              <div key={k} className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="correctIdx"
                  className="w-5 h-5 shrink-0 accent-sg-800"
                  checked={newQForm.correctIndex === idx}
                  onChange={() => setNewQForm({ ...newQForm, correctIndex: idx as 0 | 1 | 2 | 3 })}
                />
                <input
                  type="text"
                  required={idx < 2}
                  placeholder={`Odpowiedź ${String.fromCharCode(65 + idx)}`}
                  value={newQForm[k]}
                  onChange={(e) => setNewQForm({ ...newQForm, [k]: e.target.value })}
                  className="flex-1 min-h-[44px] min-w-0 px-3 py-2 rounded-lg border border-subtle bg-transparent text-sm"
                />
              </div>
            ))}
            <input
              type="text"
              placeholder="Krótkie wyjaśnienie / podstawa prawna"
              value={newQForm.explanation}
              onChange={(e) => setNewQForm({ ...newQForm, explanation: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-subtle bg-transparent text-sm"
            />
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sg-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Dodaj pytanie
            </button>
          </form>

          <div className="space-y-4">
            <div className="card p-5 space-y-3">
              <h2 className="font-bold text-base">Import / eksport pytań (JSON)</h2>
              <p className="text-xs text-secondary">
                Możesz wyeksportować swoje pytania lub wczytać zestaw z pliku JSON (np. aktualne pytania ze
                Szczytna lub bieżące wiadomości z 2027 r.).
              </p>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Import JSON
                  <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
                </label>
                <button
                  onClick={() => downloadJsonFile(state.customQuestions, 'moje-pytania-sg-ksp.json')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Eksport własnych ({state.customQuestions.length})
                </button>
              </div>
              {importMsg && <div className="text-xs font-semibold text-sg-700">{importMsg}</div>}
            </div>

            <div className="card p-5 space-y-2 max-h-80 overflow-y-auto">
              <h3 className="font-bold text-sm">Twoje pytania ({state.customQuestions.length})</h3>
              {state.customQuestions.length === 0 ? (
                <p className="text-xs text-muted">Jeszcze nie dodałeś własnych pytań.</p>
              ) : (
                state.customQuestions.map((q) => (
                  <div key={q.id} className="flex items-start justify-between gap-2 py-2 border-b border-subtle last:border-0 text-xs">
                    <div>
                      <div className="font-medium">{q.question}</div>
                      <div className="text-muted mt-0.5">{CATEGORY_LABELS[q.category]}</div>
                    </div>
                    <button
                      onClick={() => onDeleteCustomQuestion(q.id)}
                      className="text-muted hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
