import { useMemo, useState } from 'react';
import { Award, CheckCircle2, HelpCircle, RotateCcw, Shield, XCircle } from 'lucide-react';
import { ALL_RANKS, POLICJA_RANKS, SG_RANKS, type RankItem } from '../data/ranksData';

type RanksTab = 'cheat' | 'quiz';
type FormationFilter = 'both' | 'sg' | 'policja';

interface HigherQuiz {
  kind: 'higher';
  formation: 'sg' | 'policja';
  a: RankItem;
  b: RankItem;
  correctId: string;
}

interface FormationQuiz {
  kind: 'formation';
  rank: RankItem;
  correctFormation: 'sg' | 'policja';
}

type MiniQuizQuestion = HigherQuiz | FormationQuiz;

function StarShape({ cx, cy, r = 5, fill = '#E2E8F0' }: { cx: number; cy: number; r?: number; fill?: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const angle = (-90 + i * 36) * (Math.PI / 180);
    pts.push(`${(cx + rad * Math.cos(angle)).toFixed(1)},${(cy + rad * Math.sin(angle)).toFixed(1)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} />;
}

function RankEpaulette({ rank, neutral = false }: { rank: RankItem; neutral?: boolean }) {
  const isSg = rank.formation === 'sg';
  const boardBg = neutral ? '#334155' : isSg ? '#1F4B36' : '#1E3A5F';
  const borderCol = neutral ? '#64748B' : rank.visual.borderColor ?? (isSg ? '#356D51' : '#335C8E');
  const insigniaFill = neutral ? '#CBD5E1' : rank.visual.laurel ? '#FBBF24' : '#E5E7EB';

  const stripes = rank.visual.stripes ?? 0;
  const chevrons = rank.visual.chevrons ?? 0;
  const stars = rank.visual.stars ?? 0;
  const bars = rank.visual.bars ?? 0;
  const laurel = Boolean(rank.visual.laurel);

  const starPositions: [number, number][] =
    stars === 1
      ? [[46, laurel ? 16 : bars > 0 ? 15 : 22]]
      : stars === 2
        ? [
            [36, laurel ? 16 : bars > 0 ? 15 : 22],
            [56, laurel ? 16 : bars > 0 ? 15 : 22],
          ]
        : stars === 3
          ? [
              [30, bars > 0 ? 15 : 22],
              [46, bars > 0 ? 15 : 22],
              [62, bars > 0 ? 15 : 22],
            ]
          : stars === 4
            ? [
                [26, 15],
                [46, 15],
                [66, 15],
                [46, 27],
              ]
            : [];

  return (
    <svg
      viewBox="0 0 92 40"
      className="w-[76px] h-[34px] shrink-0 block"
      role="img"
      aria-label={`Pagon: ${rank.name}`}
    >
      {/* Shoulder board shape */}
      <path
        d="M6 4 L80 4 L90 20 L80 36 L6 36 Z"
        fill={boardBg}
        stroke={borderCol}
        strokeWidth={rank.visual.borderColor ? 2.6 : 1.5}
      />
      {/* Button near pointed end */}
      <circle cx={78} cy={20} r={3} fill={insigniaFill} opacity={0.85} />

      {/* Stripes (vertical bars at base) */}
      {Array.from({ length: stripes }).map((_, i) => (
        <rect key={`s-${i}`} x={13 + i * 7} y={7} width={3.5} height={26} rx={0.8} fill={insigniaFill} />
      ))}

      {/* Chevrons (podoficerowie) */}
      {Array.from({ length: chevrons }).map((_, i) => {
        const x = 18 + i * 11;
        return (
          <path
            key={`c-${i}`}
            d={`M${x} 8 L${x + 11} 20 L${x} 32`}
            fill="none"
            stroke={insigniaFill}
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}

      {/* Senior officer bars */}
      {bars > 0 && (
        <>
          <rect x={16} y={24} width={50} height={3} rx={1} fill={insigniaFill} />
          {bars >= 2 && <rect x={16} y={29} width={50} height={3} rx={1} fill={insigniaFill} />}
        </>
      )}

      {/* General laurel wreath */}
      {laurel && (
        <path
          d="M22 28 Q34 34 46 28 Q58 34 70 28"
          fill="none"
          stroke="#FBBF24"
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      )}

      {/* Stars */}
      {starPositions.map(([cx, cy], i) => (
        <StarShape key={`st-${i}`} cx={cx} cy={cy} r={stars === 4 ? 4.4 : 5} fill={insigniaFill} />
      ))}
    </svg>
  );
}

function groupByCorps(items: RankItem[]): { corps: string; ranks: RankItem[] }[] {
  const map = new Map<string, RankItem[]>();
  for (const r of items) {
    const arr = map.get(r.corps) ?? [];
    arr.push(r);
    map.set(r.corps, arr);
  }
  return Array.from(map.entries()).map(([corps, ranks]) => ({ corps, ranks }));
}

function buildQuestion(prevKey?: string): MiniQuizQuestion {
  for (let tries = 0; tries < 10; tries++) {
    const pickHigher = Math.random() < 0.55;
    if (pickHigher) {
      const formation: 'sg' | 'policja' = Math.random() < 0.5 ? 'sg' : 'policja';
      const list = formation === 'sg' ? SG_RANKS : POLICJA_RANKS;
      const i1 = Math.floor(Math.random() * list.length);
      let i2 = Math.floor(Math.random() * list.length);
      while (i2 === i1) i2 = Math.floor(Math.random() * list.length);
      const a = list[i1];
      const b = list[i2];
      const key = `h-${a.id}-${b.id}`;
      if (key === prevKey) continue;
      return {
        kind: 'higher',
        formation,
        a,
        b,
        correctId: a.order > b.order ? a.id : b.id,
      };
    } else {
      const ambiguous = new Set(['sierżant', 'starszy sierżant', 'sierżant sztabowy']);
      const uniqueRanks = ALL_RANKS.filter((r) => !ambiguous.has(r.name.replace(' Straży Granicznej', '')));
      const rank = uniqueRanks[Math.floor(Math.random() * uniqueRanks.length)];
      const key = `f-${rank.id}`;
      if (key === prevKey) continue;
      return {
        kind: 'formation',
        rank,
        correctFormation: rank.formation,
      };
    }
  }
  return {
    kind: 'formation',
    rank: SG_RANKS[4],
    correctFormation: 'sg',
  };
}

function questionKey(q: MiniQuizQuestion): string {
  return q.kind === 'higher' ? `h-${q.a.id}-${q.b.id}` : `f-${q.rank.id}`;
}

export function RanksView() {
  const [tab, setTab] = useState<RanksTab>('cheat');
  const [filter, setFilter] = useState<FormationFilter>('both');
  const [quiz, setQuiz] = useState<MiniQuizQuestion>(() => buildQuestion());
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const sgGroups = useMemo(() => groupByCorps(SG_RANKS), []);
  const polGroups = useMemo(() => groupByCorps(POLICJA_RANKS), []);

  const isAnswered = picked !== null;
  const isCorrect =
    picked !== null &&
    (quiz.kind === 'higher' ? picked === quiz.correctId : picked === quiz.correctFormation);

  const handleAnswer = (val: string) => {
    if (picked !== null) return;
    const right = quiz.kind === 'higher' ? val === quiz.correctId : val === quiz.correctFormation;
    setPicked(val);
    setScore((s) => ({ correct: s.correct + (right ? 1 : 0), total: s.total + 1 }));
  };

  const handleNextQuiz = () => {
    const next = buildQuestion(questionKey(quiz));
    setQuiz(next);
    setPicked(null);
  };

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-bold text-base">Stopnie służbowe SG i Policji</h3>
          <p className="text-xs text-muted">
            Pełne zestawienie ustawowe (art. 51 ustawy o SG i art. 47 ustawy o Policji) + szybki mini-quiz.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl surface-muted max-w-full overflow-x-auto no-scrollbar shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setTab('cheat')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'cheat'
                ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs'
                : 'text-secondary hover:text-[var(--text-primary)]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Ściągawka
          </button>
          <button
            onClick={() => setTab('quiz')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'quiz'
                ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs'
                : 'text-secondary hover:text-[var(--text-primary)]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Mini-quiz
          </button>
        </div>
      </div>

      {tab === 'cheat' ? (
        <div className="space-y-4">
          {/* Formation Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { id: 'both', label: 'Obie formacje (37 stopni)' },
                { id: 'sg', label: `Straż Graniczna (${SG_RANKS.length})` },
                { id: 'policja', label: `Policja (${POLICJA_RANKS.length})` },
              ] as { id: FormationFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setFilter(opt.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === opt.id
                    ? opt.id === 'policja'
                      ? 'bg-pol-800 text-white border-pol-800'
                      : opt.id === 'sg'
                        ? 'bg-sg-800 text-white border-sg-800'
                        : 'bg-[var(--surface-card)] text-[var(--text-primary)] border-[var(--text-muted)]'
                    : 'border-subtle text-secondary hover:bg-[var(--surface-muted)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            className={`grid grid-cols-1 gap-4 items-start ${filter === 'both' ? 'lg:grid-cols-2' : ''}`}
          >
            {(filter === 'both' || filter === 'sg') && (
              <div className="card p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-subtle">
                  <div>
                    <h4 className="font-bold text-sm text-sg-800 dark:text-sg-100">Straż Graniczna</h4>
                    <p className="text-[11px] text-muted">4 korpusy · art. 51 ustawy o SG (poglądowe pagony)</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sg-100 text-sg-800 dark:bg-sg-500/20 dark:text-sg-100">
                    {SG_RANKS.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {sgGroups.map((g) => (
                    <div key={g.corps} className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{g.corps}</div>
                      <div className="space-y-1.5">
                        {g.ranks.map((rank) => (
                          <div
                            key={rank.id}
                            className="flex items-center gap-3 p-2 rounded-xl surface-muted border border-subtle"
                          >
                            <RankEpaulette rank={rank} />
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-xs sm:text-sm leading-tight">{rank.name}</div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted mt-0.5">
                                <span className="font-mono">{rank.abbr}</span>
                                {rank.equivalentNote && <span>· {rank.equivalentNote}</span>}
                              </div>
                            </div>
                            <span className="text-[10px] font-bold text-muted tabular-nums shrink-0">
                              #{rank.order}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(filter === 'both' || filter === 'policja') && (
              <div className="card p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-subtle">
                  <div>
                    <h4 className="font-bold text-sm text-pol-800 dark:text-pol-100">Policja</h4>
                    <p className="text-[11px] text-muted">6 korpusów · art. 47 ustawy o Policji (poglądowe pagony)</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-pol-100 text-pol-800 dark:bg-pol-700/30 dark:text-pol-100">
                    {POLICJA_RANKS.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {polGroups.map((g) => (
                    <div key={g.corps} className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{g.corps}</div>
                      <div className="space-y-1.5">
                        {g.ranks.map((rank) => (
                          <div
                            key={rank.id}
                            className="flex items-center gap-3 p-2 rounded-xl surface-muted border border-subtle"
                          >
                            <RankEpaulette rank={rank} />
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-xs sm:text-sm leading-tight">{rank.name}</div>
                              <div className="text-[11px] text-muted font-mono mt-0.5">{rank.abbr}</div>
                            </div>
                            <span className="text-[10px] font-bold text-muted tabular-nums shrink-0">
                              #{rank.order}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card p-4 sm:p-6 space-y-5 max-w-2xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span className="text-sm font-bold">
                Wynik: {score.correct} / {score.total}
              </span>
            </div>
            {score.total > 0 && (
              <button
                onClick={() => {
                  setScore({ correct: 0, total: 0 });
                  handleNextQuiz();
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-subtle text-xs font-semibold text-secondary hover:bg-[var(--surface-muted)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Zeruj
              </button>
            )}
          </div>

          {quiz.kind === 'higher' ? (
            <div className="space-y-4">
              <div>
                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    quiz.formation === 'sg'
                      ? 'bg-sg-100 text-sg-800 dark:bg-sg-500/20 dark:text-sg-100'
                      : 'bg-pol-100 text-pol-800 dark:bg-pol-700/30 dark:text-pol-100'
                  }`}
                >
                  {quiz.formation === 'sg' ? 'Straż Graniczna' : 'Policja'}
                </span>
                <h4 className="text-base sm:text-lg font-bold mt-2">Który stopień jest wyższy?</h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[quiz.a, quiz.b].map((opt) => {
                  const chosen = picked === opt.id;
                  const right = opt.id === quiz.correctId;
                  let cls = 'border-subtle hover:bg-[var(--surface-muted)]';
                  if (isAnswered) {
                    if (right) cls = 'border-sg-500 bg-sg-100/70 dark:bg-sg-500/20';
                    else if (chosen) cls = 'border-red-500 bg-red-100/60 dark:bg-red-500/20';
                  }
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleAnswer(opt.id)}
                      disabled={isAnswered}
                      className={`min-h-[72px] p-4 rounded-xl border text-left transition cursor-pointer flex items-center gap-3 ${cls}`}
                    >
                      <RankEpaulette rank={opt} neutral={!isAnswered} />
                      <div className="min-w-0">
                        <div className="font-bold text-sm leading-snug">{opt.name}</div>
                        <div className="text-[11px] text-muted mt-0.5">
                          {isAnswered ? `#${opt.order} · ${opt.corps}` : opt.abbr}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full surface-muted text-secondary">
                  Rozpoznaj formację
                </span>
                <h4 className="text-base sm:text-lg font-bold mt-2">To stopień SG czy Policji?</h4>
              </div>

              <div className="rounded-xl p-4 surface-muted border border-subtle flex items-center gap-3">
                <RankEpaulette rank={quiz.rank} neutral={!isAnswered} />
                <div className="min-w-0">
                  <div className="text-base font-bold">{quiz.rank.name.replace(' Straży Granicznej', '')}</div>
                  <div className="text-xs text-muted mt-0.5">
                    {isAnswered ? `${quiz.rank.abbr} · ${quiz.rank.corps}` : 'Ukryto skrót i barwę pagonu'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { id: 'sg', label: 'Straż Graniczna' },
                    { id: 'policja', label: 'Policja' },
                  ] as const
                ).map((opt) => {
                  const chosen = picked === opt.id;
                  const right = opt.id === quiz.correctFormation;
                  let cls = 'border-subtle hover:bg-[var(--surface-muted)]';
                  if (isAnswered) {
                    if (right) cls = 'border-sg-500 bg-sg-100/70 dark:bg-sg-500/20';
                    else if (chosen) cls = 'border-red-500 bg-red-100/60 dark:bg-red-500/20';
                  }
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleAnswer(opt.id)}
                      disabled={isAnswered}
                      className={`min-h-[52px] px-4 py-3 rounded-xl border text-sm font-bold transition cursor-pointer ${cls}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {isAnswered && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-subtle">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-sg-500 shrink-0" />
                    <span className="text-sg-800 dark:text-sg-100">Dobrze!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <span className="text-red-700 dark:text-red-300">
                      Prawidłowa odpowiedź:{' '}
                      {quiz.kind === 'higher'
                        ? quiz.correctId === quiz.a.id
                          ? quiz.a.abbr
                          : quiz.b.abbr
                        : quiz.correctFormation === 'sg'
                          ? 'Straż Graniczna'
                          : 'Policja'}
                    </span>
                  </>
                )}
              </div>
              <button
                onClick={handleNextQuiz}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-sg-800 hover:bg-sg-700 text-white text-sm font-semibold cursor-pointer"
              >
                Następne pytanie
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
