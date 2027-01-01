import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

type DiagramMode = 'sg' | 'policja';

interface Point {
  x: number;
  y: number;
  label: string;
  role?: string;
}

interface PathStep {
  from: string;
  to: string;
  title: string;
  tip: string;
  shoulder?: 'lewy' | 'prawy';
}

interface ModeConfig {
  title: string;
  subtitle: string;
  sequenceText: string;
  lapsLabel: string;
  points: Record<string, Point>;
  order: string[];
  steps: PathStep[];
  note: string;
}

// SVG coordinate frame: rectangle spans x=[70..330] (5 m = 260 px), y=[55..211] (3 m = 156 px)
// Center is (200, 133).
const MODES: Record<DiagramMode, ModeConfig> = {
  sg: {
    title: 'Straż Graniczna — bieg po kopercie 3×5 m',
    subtitle: 'Trasa 1 okrążenia (powtórz 3 razy): A → B → C → D → B → E → A',
    sequenceText: 'A → B → C → D → B → E → A (×3)',
    lapsLabel: '3 okrążenia',
    points: {
      A: { x: 70, y: 211, label: 'A', role: 'Start / Meta' },
      B: { x: 200, y: 133, label: 'B', role: 'Środek' },
      C: { x: 330, y: 211, label: 'C', role: 'Narożnik' },
      D: { x: 330, y: 55, label: 'D', role: 'Narożnik' },
      E: { x: 70, y: 55, label: 'E', role: 'Narożnik' },
    },
    order: ['A', 'B', 'C', 'D', 'B', 'E', 'A'],
    steps: [
      {
        from: 'A',
        to: 'B',
        title: 'Start z A w stronę środka B',
        tip: 'Wyjście z pozycji wysokiej lub półniskiej za linią przy chorągiewce A (omijana lewym barkiem na nawrotach). Dynamiczny start po przekątnej do B.',
        shoulder: 'lewy',
      },
      {
        from: 'B',
        to: 'C',
        title: 'Od B do narożnika C',
        tip: 'Przebiegnij płynnie obok środkowej chorągiewki B i kieruj się do prawego dolnego narożnika C. Obniż środek ciężkości przed nawrotem.',
      },
      {
        from: 'C',
        to: 'D',
        title: 'Nawrót w C (lewym barkiem) → D',
        tip: 'Omiń chorągiewkę C od zewnętrznej strony lewym barkiem i przyspiesz wzdłuż krótszego boku (3 m) do D.',
        shoulder: 'lewy',
      },
      {
        from: 'D',
        to: 'B',
        title: 'Nawrót w D (lewym barkiem) → środek B',
        tip: 'Omiń D od zewnątrz lewym barkiem i wróć po przekątnej do środka B. Pilnuj, by nie strącić tyczki.',
        shoulder: 'lewy',
      },
      {
        from: 'B',
        to: 'E',
        title: 'Zwrot przy B (prawym barkiem) → E',
        tip: 'Jedyna chorągiewka na trasie SG omijana prawym barkiem! Ciasny łuk od zewnątrz bez dotykania stojaka i bieg do E.',
        shoulder: 'prawy',
      },
      {
        from: 'E',
        to: 'A',
        title: 'Nawrót w E (lewym barkiem) → powrót do A',
        tip: 'Omiń E lewym barkiem i wybiegnij wzdłuż boku 3 m do A. Po 1. i 2. okrążeniu obiegasz A lewym barkiem i lecisz dalej; po 3. finiszujesz!',
        shoulder: 'lewy',
      },
    ],
    note: 'W oficjalnym opisie SG środek koperty oznaczono jako B (wyjątek: prawy bark). Pozostałe chorągiewki (A, C, D, E) omijasz od zewnątrz lewym barkiem — bez dotykania i przewracania.',
  },
  policja: {
    title: 'Policja / KSP — koperta 3×5 m (Dz.U. 2025 poz. 248)',
    subtitle: 'Trasa 1 okrążenia (powtórz 3 razy): A → B → E → C → D → E → A',
    sequenceText: 'A → B → E → C → D → E → A (×3)',
    lapsLabel: '3 okrążenia · max 33 s',
    points: {
      A: { x: 70, y: 211, label: 'A', role: 'Start / Meta' },
      B: { x: 330, y: 211, label: 'B', role: 'Narożnik' },
      C: { x: 70, y: 55, label: 'C', role: 'Narożnik' },
      D: { x: 330, y: 55, label: 'D', role: 'Narożnik' },
      E: { x: 200, y: 133, label: 'E', role: 'Środek' },
    },
    order: ['A', 'B', 'E', 'C', 'D', 'E', 'A'],
    steps: [
      {
        from: 'A',
        to: 'B',
        title: 'Start z A wzdłuż boku 5 m → B',
        tip: 'Wyraźny start od stojaka A i dynamiczny bieg wzdłuż dłuższego boku prostokąta (5 m) do B. Buty halowe z dobrą przyczepnością to podstawa.',
      },
      {
        from: 'B',
        to: 'E',
        title: 'Nawrót w B → środek E',
        tip: 'Omiń stojak B od strony zewnętrznej (lewym barkiem) i wejdź na przekątną w kierunku środkowego stojaka E.',
        shoulder: 'lewy',
      },
      {
        from: 'E',
        to: 'C',
        title: 'Przebieg obok E → narożnik C',
        tip: 'Utrzymaj płynną linię biegu po przekątnej przez środek koperty prosto do lewego górnego narożnika C.',
      },
      {
        from: 'C',
        to: 'D',
        title: 'Nawrót w C → wzdłuż boku 5 m → D',
        tip: 'Ciasno omiń C od strony zewnętrznej (prawym barkiem) i przyspiesz wzdłuż górnego boku 5 m do D.',
        shoulder: 'prawy',
      },
      {
        from: 'D',
        to: 'E',
        title: 'Nawrót w D → środek E',
        tip: 'Omiń stojak D od zewnątrz (prawym barkiem) i natychmiast skieruj się po przekątnej z powrotem do E.',
        shoulder: 'prawy',
      },
      {
        from: 'E',
        to: 'A',
        title: 'Przebieg obok E → powrót do A',
        tip: 'Zakończ przekątną przy A. Jeśli to 1. lub 2. okrążenie, omiń A od zewnątrz i natychmiast zacznij kolejne. Po 3. okrążeniu przekrocz linię mety pełnym sprintem!',
      },
    ],
    note: 'W Policji (Dz.U. 2025 poz. 248) środek oznaczono literą E. Każdą z 3 pętli wykonujesz bez przerwy; błąd techniczny lub przewrócenie stojaka oznacza przerwanie próby (1 powtórka tego samego dnia).',
  },
};

export function EnvelopeDiagram() {
  const [mode, setMode] = useState<DiagramMode>('sg');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const cfg = MODES[mode];
  const currentStep = cfg.steps[stepIdx];

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [mode]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % cfg.steps.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [playing, cfg.steps.length]);

  const activeColor = mode === 'sg' ? '#40916C' : '#3B82F6';
  const activeColorSoft = mode === 'sg' ? 'rgba(64, 145, 108, 0.25)' : 'rgba(59, 130, 246, 0.25)';

  // Compute runner dot position along the active segment (at 72% for direction clarity)
  const pFrom = cfg.points[currentStep.from];
  const pTo = cfg.points[currentStep.to];
  const midX = (pFrom.x + pTo.x) / 2;
  const midY = (pFrom.y + pTo.y) / 2;
  const angleDeg = (Math.atan2(pTo.y - pFrom.y, pTo.x - pFrom.x) * 180) / Math.PI;

  return (
    <div className="card p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-bold text-sm sm:text-base">{cfg.title}</h3>
          <p className="text-xs text-muted mt-0.5">{cfg.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl surface-muted max-w-full overflow-x-auto no-scrollbar shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setMode('sg')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'sg' ? 'bg-sg-800 text-white' : 'text-secondary hover:text-[var(--text-primary)]'
            }`}
          >
            SG (koperta 3×5 m)
          </button>
          <button
            onClick={() => setMode('policja')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'policja' ? 'bg-pol-800 text-white' : 'text-secondary hover:text-[var(--text-primary)]'
            }`}
          >
            Policja / KSP (3 okr.)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* SVG Court */}
        <div className="lg:col-span-7 rounded-2xl surface-muted border border-subtle p-2 sm:p-3">
          <svg
            viewBox="0 0 400 266"
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`Schemat biegu po kopercie 3×5 m: ${cfg.sequenceText}`}
          >
            {/* Outer rectangle 5m x 3m */}
            <rect
              x={70}
              y={55}
              width={260}
              height={156}
              rx={6}
              fill="none"
              stroke="var(--surface-border)"
              strokeWidth={2}
              strokeDasharray="6 5"
            />
            {/* Diagonals */}
            <line x1={70} y1={55} x2={330} y2={211} stroke="var(--surface-border)" strokeWidth={1.5} strokeDasharray="4 5" />
            <line x1={330} y1={55} x2={70} y2={211} stroke="var(--surface-border)" strokeWidth={1.5} strokeDasharray="4 5" />

            {/* Dimension labels */}
            <text x={200} y={32} textAnchor="middle" fill="var(--text-muted)" fontSize={12} fontWeight={600}>
              5,0 m
            </text>
            <line x1={70} y1={39} x2={330} y2={39} stroke="var(--text-muted)" strokeWidth={1} opacity={0.5} />
            <text
              x={36}
              y={133}
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize={12}
              fontWeight={600}
              transform="rotate(-90 36 133)"
            >
              3,0 m
            </text>
            <line x1={48} y1={55} x2={48} y2={211} stroke="var(--text-muted)" strokeWidth={1} opacity={0.5} />

            {/* Faint full route */}
            {cfg.steps.map((st, idx) => {
              const a = cfg.points[st.from];
              const b = cfg.points[st.to];
              const done = idx < stepIdx;
              return (
                <line
                  key={`${mode}-${idx}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={done ? activeColor : 'var(--text-muted)'}
                  strokeOpacity={done ? 0.55 : 0.22}
                  strokeWidth={done ? 3.5 : 2}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Active segment glow + line */}
            <line
              x1={pFrom.x}
              y1={pFrom.y}
              x2={pTo.x}
              y2={pTo.y}
              stroke={activeColorSoft}
              strokeWidth={12}
              strokeLinecap="round"
            />
            <line
              x1={pFrom.x}
              y1={pFrom.y}
              x2={pTo.x}
              y2={pTo.y}
              stroke={activeColor}
              strokeWidth={4}
              strokeLinecap="round"
            />

            {/* Direction chevron on active segment */}
            <g transform={`translate(${midX}, ${midY}) rotate(${angleDeg})`}>
              <circle r={11} fill={activeColor} />
              <path d="M-3 -4 L4 0 L-3 4" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            </g>

            {/* Flags / Stands */}
            {Object.values(cfg.points).map((pt) => {
              const isFrom = pt.label === currentStep.from;
              const isTo = pt.label === currentStep.to;
              const isStart = pt.role === 'Start / Meta';
              const isCenter = pt.role === 'Środek';
              const fill = isTo
                ? activeColor
                : isFrom
                  ? 'var(--surface-card)'
                  : isStart
                    ? '#C9973E'
                    : 'var(--surface-card)';
              const stroke = isTo || isFrom ? activeColor : isStart ? '#C9973E' : 'var(--text-secondary)';
              const textFill = isTo || (isStart && !isFrom) ? '#FFFFFF' : 'var(--text-primary)';
              const labelY = pt.y > 160 ? pt.y + 30 : isCenter ? pt.y - 22 : pt.y - 21;

              return (
                <g key={pt.label}>
                  {(isFrom || isTo) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={20}
                      fill="none"
                      stroke={activeColor}
                      strokeWidth={2}
                      opacity={0.35}
                    />
                  )}
                  <circle cx={pt.x} cy={pt.y} r={14} fill={fill} stroke={stroke} strokeWidth={2.5} />
                  <text
                    x={pt.x}
                    y={pt.y + 4.5}
                    textAnchor="middle"
                    fill={textFill}
                    fontSize={13}
                    fontWeight={800}
                  >
                    {pt.label}
                  </text>
                  {pt.role && (
                    <text
                      x={pt.x}
                      y={labelY}
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontSize={10.5}
                      fontWeight={600}
                    >
                      {pt.role}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Bottom badge inside SVG */}
            <text x={200} y={252} textAnchor="middle" fill="var(--text-secondary)" fontSize={11} fontWeight={700}>
              {cfg.sequenceText}
            </text>
          </svg>
        </div>

        {/* Step Controls & Callout */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-secondary">
              Odcinek {stepIdx + 1} / {cfg.steps.length}:{' '}
              <span className="text-[var(--text-primary)]">
                {currentStep.from} → {currentStep.to}
              </span>
            </span>
            <span className="px-2 py-0.5 rounded-full surface-muted text-muted font-medium">
              {cfg.lapsLabel}
            </span>
          </div>

          <div className="rounded-xl p-3.5 border border-subtle surface-muted space-y-1.5 min-h-[112px]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="font-bold text-sm">{currentStep.title}</div>
              {currentStep.shoulder && (
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                    currentStep.shoulder === 'prawy'
                      ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-500'
                      : 'bg-sg-100 text-sg-800 dark:bg-sg-500/20 dark:text-sg-100'
                  }`}
                >
                  {currentStep.shoulder} bark
                </span>
              )}
            </div>
            <p className="text-xs text-secondary leading-relaxed">{currentStep.tip}</p>
          </div>

          {/* Step dots */}
          <div className="grid grid-cols-6 gap-1.5">
            {cfg.steps.map((st, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(idx);
                }}
                aria-label={`Krok ${idx + 1}: ${st.from} do ${st.to}`}
                className={`min-h-[36px] rounded-lg text-[11px] font-bold transition cursor-pointer border ${
                  idx === stepIdx
                    ? mode === 'sg'
                      ? 'bg-sg-800 text-white border-sg-800'
                      : 'bg-pol-800 text-white border-pol-800'
                    : idx < stepIdx
                      ? 'surface-muted border-subtle text-[var(--text-primary)]'
                      : 'border-subtle text-muted hover:text-[var(--text-primary)]'
                }`}
              >
                {st.from}→{st.to}
              </button>
            ))}
          </div>

          {/* Playback controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaying((p) => !p)}
              className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition cursor-pointer ${
                mode === 'sg' ? 'bg-sg-800 hover:bg-sg-700' : 'bg-pol-800 hover:bg-pol-700'
              }`}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {playing ? 'Pauza' : 'Animuj trasę'}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx((p) => (p + 1) % cfg.steps.length);
              }}
              aria-label="Następny krok"
              className="min-h-[44px] px-3.5 rounded-xl border border-subtle text-secondary hover:bg-[var(--surface-muted)] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              <span className="hidden sm:inline">Krok</span>
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              aria-label="Resetuj schemat"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-subtle text-secondary hover:bg-[var(--surface-muted)] inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-muted leading-relaxed">{cfg.note}</p>
        </div>
      </div>
    </div>
  );
}
