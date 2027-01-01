import { useEffect, useState } from 'react';
import { POLICJA_NORMS, SG_TRIAL_META, SG_NORMS } from '../data/fitnessNorms';
import { scoreSgFitness, scorePolicjaFitness } from '../lib/fitnessScoring';
import { todayIsoDate } from '../lib/scheduleGenerator';
import { pace, trend } from '../lib/training';
import { playFinishSignal } from '../lib/audioTimer';
import type {
  AppState,
  SingleFormation,
  SgTrialId,
  PolicjaTrialId,
} from '../types/app';
import '../views/salary.css';
type Props = {
  state: AppState;
  save: (data: AppState['measurements']) => void;
  formation: SingleFormation;
  choose: (f: SingleFormation) => void;
  update: (key: string, n: number | '') => void;
  log: () => void;
};
function Clock({
  seconds,
  apply,
}: {
  seconds?: number;
  apply?: (v: number) => void;
}) {
  const [start, run] = useState(0);
  const [elapsed, set] = useState(0);
  useEffect(() => {
    if (!start) return;
    const t = setInterval(() => {
      const now = (Date.now() - start) / 1000;
      if (seconds && now >= seconds) {
        set(seconds);
        run(0);
        playFinishSignal();
      } else set(now);
    }, 50);
    return () => clearInterval(t);
  }, [start, seconds]);
  return (
    <div className="space-y-2">
      <h3>
        {seconds ? 'Odliczanie' : 'Stoper'} ·{' '}
        {(seconds ? seconds - elapsed : elapsed).toFixed(1)} s
      </h3>
      <div className="sections">
        <button
          disabled={!!seconds && elapsed >= seconds}
          onClick={() => run(start ? 0 : Date.now() - elapsed * 1000)}
        >
          {start ? 'Stop' : 'Start'}
        </button>
        <button
          onClick={() => {
            run(0);
            set(0);
          }}
        >
          Wyzeruj
        </button>
        {apply && !start && elapsed > 0 && (
          <button onClick={() => apply(Math.round(elapsed * 10) / 10)}>
            Wpisz czas
          </button>
        )}
      </div>
    </div>
  );
}
export function TrainingTools({
  state,
  formation,
  choose,
  update,
  log,
  save,
}: Props) {
  const sg = formation === 'sg';
  const [step, move] = useState(0);
  const [saved, notice] = useState(false);
  const [distance, meters] = useState(1000),
    [time, seconds] = useState(270);
  const [kg, weight] = useState(''),
    [cm, waist] = useState('');
  const history = state.fitnessLogs.filter((l) => l.formation === formation);
  const best = Math.max(
    0,
    ...history.map((l) => (sg ? l.sgTotal : l.polTotal) ?? 0),
  );
  const norms = SG_NORMS[state.profile.gender][state.profile.ageGroup];
  const a = scoreSgFitness(
      state.sgInputs,
      state.profile.gender,
      state.profile.ageGroup,
    ),
    b = scorePolicjaFitness(state.polInputs);
  const trials = sg
    ? (Object.keys(SG_TRIAL_META) as SgTrialId[]).map((id) => ({
        id,
        ...SG_TRIAL_META[id],
        score: a.trials[id].grade / 5,
        unit:
          id === 'sklon'
            ? 'poziom 0–3'
            : id === 'bieg'
              ? 's · ' + norms.bieg.distanceLabel
              : norms[id].unit,
        value: state.sgInputs[id],
      }))
    : (Object.keys(POLICJA_NORMS) as PolicjaTrialId[]).map((id) => ({
        id,
        ...POLICJA_NORMS[id],
        score: b.trials[id].points / 15,
        value: state.polInputs[id],
      }));
  const t = trials[step] ?? trials[0];
  const weakest = [...trials].sort((a, b) => a.score - b.score);
  const measurements = state.measurements ?? [];
  const total = sg ? a.totalGrades : b.totalPoints;
  const pass = sg ? a.passed : b.passed;
  const complete = trials.every(
    (v) => v.value !== '' && (v.id === 'sklon' || v.value > 0),
  );
  return (
    <div className="pay career space-y-4">
      <div className="sections">
        {(['sg', 'policja'] as const).map((f) => (
          <button
            key={f}
            aria-pressed={formation === f}
            onClick={() => {
              move(0);
              notice(false);
              choose(f);
            }}
          >
            {f === 'sg' ? 'SG' : 'Policja'}
          </button>
        ))}
      </div>
      <section className="card p-4 space-y-3">
        <h3>
          Egzamin sprawnościowy · {step + 1}/{trials.length}
        </h3>
        <small>
          Wyniki są wspólne z kalkulatorem. Przed próbami zrób rozgrzewkę.
          Przerwij w razie bólu.
        </small>
        <progress max={trials.length} value={step + 1} />
        <p>
          <b>{t.name}</b>
        </p>
        <p>{t.technique}</p>
        <Clock
          key={t.id}
          seconds={t.timerPreset?.seconds}
          apply={
            t.timerPreset?.mode === 'stopwatch'
              ? (v) => update(t.id, v)
              : undefined
          }
        />
        <label>
          Wynik ({t.unit})
          <input
            type="number"
            min={0}
            step="any"
            value={t.value}
            onChange={(e) => {
              notice(false);
              const n = Math.max(0, +e.target.value);
              update(
                t.id,
                t.id === 'sklon'
                  ? Math.min(3, Math.floor(n))
                  : e.target.value === ''
                    ? ''
                    : n,
              );
            }}
          />
        </label>
        <div className="sections">
          <button disabled={step === 0} onClick={() => move(step - 1)}>
            Wstecz
          </button>
          {step < trials.length - 1 ? (
            <button onClick={() => move(step + 1)}>Następna próba</button>
          ) : (
            <button
              disabled={!complete || saved}
              onClick={() => {
                log();
                notice(true);
              }}
            >
              {saved ? 'Zapisano' : 'Zapisz w dzienniku'}
            </button>
          )}
        </div>
        <p className={complete && pass ? 'pay-status' : 'pay-warning'}>
          {total}/{sg ? 30 : 60} pkt ·{' '}
          {!complete
            ? 'Uzupełnij wszystkie próby'
            : pass
              ? 'Zaliczone'
              : 'Poniżej wymagań'}
        </p>
        <p>
          Rekord w dzienniku · {best} pkt · {history.length} wpisów
        </p>
        {complete && total > best && <b>Nowy rekord próbny</b>}
      </section>
      <section className="card p-4 space-y-2">
        <h3>Plan na tydzień</h3>
        <small>
          Priorytet mają najsłabiej punktowane próby. Uzupełnij wyniki, aby
          dopasować plan. Zachowaj dzień odpoczynku między sesjami.
        </small>
        {weakest.slice(0, 3).map((w, i) => (
          <details key={w.id}>
            <summary>
              {['Poniedziałek', 'Środa', 'Sobota'][i]} · {w.shortName}
            </summary>
            <p>{w.technique}</p>
            <small>
              {w.score < 0.6
                ? 'Zacznij od techniki w spokojnym tempie.'
                : 'Utrwal technikę i porównaj następną próbę z dziennikiem.'}{' '}
              {w.mistakes[0]}
            </small>
          </details>
        ))}
        <h3>Prognoza progu punktowego</h3>
        <p>{trend(history, formation)}</p>
        <small>
          Prosta ekstrapolacja od pierwszego do ostatniego z maksymalnie sześciu
          dni pomiarowych. Nie gwarantuje zaliczenia.
        </small>
      </section>
      <section className="card p-4 space-y-2">
        <h3>Tempo biegu</h3>
        <div className="pay-grid">
          <label>
            Dystans (m)
            <input
              type="number"
              min={0}
              value={distance || ''}
              onChange={(e) => meters(+e.target.value)}
            />
          </label>
          <label>
            Czas (s)
            <input
              type="number"
              min={0}
              value={time || ''}
              onChange={(e) => seconds(+e.target.value)}
            />
          </label>
        </div>
        <b>{pace(distance, time)}</b>
      </section>
      <section className="card p-4 space-y-3">
        <h3>Dziennik pomiarów</h3>
        <small>
          Pomiary zapisują się lokalnie i w kopii danych. Jeden wpis dziennie.
        </small>
        <div className="pay-grid">
          <label>
            Masa (kg)
            <input
              type="number"
              step=".1"
              value={kg}
              onChange={(e) => weight(e.target.value)}
            />
          </label>
          <label>
            Pas (cm, opcjonalnie)
            <input
              type="number"
              value={cm}
              onChange={(e) => waist(e.target.value)}
            />
          </label>
        </div>
        <button
          className="pay-btn"
          disabled={+kg <= 0 || +kg > 600 || +cm < 0 || +cm > 400}
          onClick={() => {
            const date = todayIsoDate();
            save([
              { date, kg: +kg, cm: +cm },
              ...measurements.filter((m) => m.date !== date),
            ]);
            weight('');
            waist('');
          }}
        >
          Zapisz dzisiejszy pomiar
        </button>
        {measurements.map((m) => (
          <div className="pay-row" key={m.date}>
            {m.date} · {m.kg} kg {m.cm > 0 && ' · ' + m.cm + ' cm'}
            <button
              className="pay-btn"
              onClick={() =>
                save(measurements.filter((v) => v.date !== m.date))
              }
            >
              Usuń
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
