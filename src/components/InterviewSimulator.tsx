import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { INTERVIEW_QUESTIONS } from '../data/prepGuides';
import { playBeep, playFinishSignal } from '../lib/audioTimer';
import type { Formation } from '../types/app';

interface InterviewSimulatorProps {
  notes: Record<string, string>;
  ratings: Record<string, 'confident' | 'practice'>;
  onUpdateNote: (id: string, note: string) => void;
  onUpdateRating: (id: string, rating: 'confident' | 'practice') => void;
  activeFormation: Formation;
}

export function InterviewSimulator({
  notes,
  ratings,
  onUpdateNote,
  onUpdateRating,
  activeFormation,
}: InterviewSimulatorProps) {
  const pool = useMemo(
    () =>
      INTERVIEW_QUESTIONS.filter(
        (q) => activeFormation === 'both' || q.formation === 'both' || q.formation === activeFormation,
      ),
    [activeFormation],
  );

  const [currentId, setCurrentId] = useState<string>(() => pool[0]?.id ?? INTERVIEW_QUESTIONS[0].id);
  const [showHint, setShowHint] = useState(false);
  const [durationSec, setDurationSec] = useState<60 | 90>(60);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const lastBeepSecRef = useRef<number | null>(null);

  const currentIdx = Math.max(
    0,
    pool.findIndex((q) => q.id === currentId),
  );
  const currentQ = pool[currentIdx] ?? pool[0];

  useEffect(() => {
    if (!pool.some((q) => q.id === currentId) && pool[0]) {
      setCurrentId(pool[0].id);
      setShowHint(false);
    }
  }, [pool, currentId]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (soundOn) playFinishSignal();
          return 0;
        }
        const next = prev - 1;
        if (soundOn && next <= 5 && next > 0 && lastBeepSecRef.current !== next) {
          lastBeepSecRef.current = next;
          playBeep(next === 1 ? 1040 : 780, 110, 0.14);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, soundOn]);

  const resetTimer = (targetDuration = durationSec) => {
    setRunning(false);
    lastBeepSecRef.current = null;
    setTimeLeft(targetDuration);
  };

  const handleSelectDuration = (sec: 60 | 90) => {
    setDurationSec(sec);
    resetTimer(sec);
  };

  const handleNext = () => {
    const nextIdx = (currentIdx + 1) % pool.length;
    setCurrentId(pool[nextIdx].id);
    setShowHint(false);
    resetTimer(durationSec);
  };

  const handleRandom = () => {
    if (pool.length <= 1) return;
    const candidates = pool.filter((q) => q.id !== currentQ.id);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setCurrentId(pick.id);
    setShowHint(false);
    resetTimer(durationSec);
  };

  const confidentCount = pool.filter((q) => ratings[q.id] === 'confident').length;
  const practiceCount = pool.filter((q) => ratings[q.id] === 'practice').length;
  const progressPct = pool.length ? Math.round((confidentCount / pool.length) * 100) : 0;

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const clockText = `${mins}:${String(secs).padStart(2, '0')}`;
  const currentRating = currentQ ? ratings[currentQ.id] : undefined;

  if (!currentQ) return null;

  return (
    <div className="space-y-4">
      {/* Progress Banner */}
      <div className="card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm sm:text-base">Symulator rozmowy kwalifikacyjnej</h3>
            <p className="text-xs text-muted">
              Odpowiadaj na głos z timerem (60 lub 90 s), zapisz kluczowe myśli i oceń swoją pewność.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sg-100 text-sg-800 dark:bg-sg-500/20 dark:text-sg-100">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {confidentCount}/{pool.length} pewnie
            </span>
            {practiceCount > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-500">
                {practiceCount} do powtórki
              </span>
            )}
          </div>
        </div>
        <div className="h-2 rounded-full surface-muted overflow-hidden">
          <div
            className="h-full bg-sg-600 dark:bg-sg-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question + Timer Card */}
      <div className="card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted">
              Pytanie {currentIdx + 1} / {pool.length}
            </span>
            <span
              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                currentQ.formation === 'sg'
                  ? 'bg-sg-100 text-sg-800 dark:bg-sg-500/20 dark:text-sg-100'
                  : currentQ.formation === 'policja'
                    ? 'bg-pol-100 text-pol-800 dark:bg-pol-700/30 dark:text-pol-100'
                    : 'surface-muted text-secondary'
              }`}
            >
              {currentQ.formation === 'both' ? 'SG + Policja' : currentQ.formation === 'sg' ? 'SG' : 'KSP'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleRandom}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-subtle text-xs font-semibold text-secondary hover:bg-[var(--surface-muted)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Losowe
            </button>
            <button
              onClick={handleNext}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-subtle text-xs font-semibold text-secondary hover:bg-[var(--surface-muted)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              Następne
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-base sm:text-lg font-bold leading-snug">{currentQ.question}</p>

        {/* Timer Controls */}
        <div className="rounded-xl p-3.5 border border-subtle surface-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <div className="flex items-center gap-2">
              <Timer className={`w-5 h-5 ${timeLeft <= 10 && timeLeft > 0 ? 'text-amber-500' : 'text-muted'}`} />
              <span
                className={`font-mono text-2xl font-bold tabular-nums ${
                  timeLeft === 0
                    ? 'text-red-500'
                    : timeLeft <= 10
                      ? 'text-amber-600 dark:text-amber-500'
                      : ''
                }`}
              >
                {clockText}
              </span>
            </div>

            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--surface-card)] border border-subtle">
              {([60, 90] as const).map((sec) => (
                <button
                  key={sec}
                  onClick={() => handleSelectDuration(sec)}
                  className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    durationSec === sec
                      ? 'bg-sg-800 text-white'
                      : 'text-secondary hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sec} s
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (timeLeft === 0) setTimeLeft(durationSec);
                lastBeepSecRef.current = null;
                setRunning((r) => !r);
              }}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-sg-800 hover:bg-sg-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pauza' : timeLeft === 0 ? 'Od nowa' : 'Start'}
            </button>
            <button
              onClick={() => resetTimer(durationSec)}
              aria-label="Resetuj timer"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] text-secondary hover:bg-[var(--surface-muted)] inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Wycisz dźwięk' : 'Włącz dźwięk'}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] text-secondary hover:bg-[var(--surface-muted)] inline-flex items-center justify-center cursor-pointer"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Collapsible Hint */}
        <div>
          <button
            onClick={() => setShowHint((h) => !h)}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-subtle text-xs font-semibold text-secondary hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            {showHint ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showHint ? 'Ukryj wskazówkę' : 'Pokaż wskazówkę komisji'}
          </button>
          {showHint && (
            <div className="mt-2.5 p-3.5 rounded-xl border border-amber-500/30 bg-amber-100/60 dark:bg-amber-500/10 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              <span className="font-bold text-amber-600 dark:text-amber-500">Wskazówka: </span>
              {currentQ.hint}
            </div>
          )}
        </div>

        {/* Answer Notes */}
        <div className="space-y-1.5">
          <label htmlFor={`int-note-${currentQ.id}`} className="text-xs font-semibold text-secondary block">
            Twoja odpowiedź / punkty kluczowe (zapisywane automatycznie)
          </label>
          <textarea
            id={`int-note-${currentQ.id}`}
            rows={4}
            value={notes[currentQ.id] ?? ''}
            onChange={(e) => onUpdateNote(currentQ.id, e.target.value)}
            placeholder="Wypisz 3–4 konkrety, przykład z życia (schemat STAR), liczby lub nazwę oddziału..."
            className="w-full rounded-xl border border-subtle bg-[var(--surface-card)] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sg-500/50 resize-y"
          />
        </div>

        {/* Self-Rating */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={() => onUpdateRating(currentQ.id, 'practice')}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
              currentRating === 'practice'
                ? 'bg-amber-500 text-white border-amber-500'
                : 'border-subtle text-secondary hover:bg-[var(--surface-muted)]'
            }`}
          >
            Do dopracowania
          </button>
          <button
            onClick={() => onUpdateRating(currentQ.id, 'confident')}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
              currentRating === 'confident'
                ? 'bg-sg-800 text-white border-sg-800 dark:bg-sg-600 dark:border-sg-600'
                : 'border-subtle text-secondary hover:bg-[var(--surface-muted)]'
            }`}
          >
            Pewnie ✓
          </button>
        </div>
      </div>

      {/* Quick question pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {pool.map((q, idx) => {
          const r = ratings[q.id];
          const active = q.id === currentQ.id;
          return (
            <button
              key={q.id}
              onClick={() => {
                setCurrentId(q.id);
                setShowHint(false);
                resetTimer(durationSec);
              }}
              className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
                active
                  ? 'bg-sg-800 text-white border-sg-800 dark:bg-sg-600 dark:border-sg-600'
                  : r === 'confident'
                    ? 'bg-sg-100 text-sg-800 border-sg-500/30 dark:bg-sg-500/20 dark:text-sg-100'
                    : r === 'practice'
                      ? 'bg-amber-100 text-amber-600 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-500'
                      : 'border-subtle text-muted hover:text-[var(--text-primary)]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
