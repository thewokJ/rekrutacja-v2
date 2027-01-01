import { useEffect, useState } from 'react';
import { questionsFor } from './questions';
import {
  evaluate,
  info,
  names,
  today,
  type Props,
  type Question,
  type Workout,
} from './model';
export function Tabs({
  items,
  value,
  change,
}: {
  items: string[];
  value: number;
  change: (i: number) => void;
}) {
  return (
    <div className="sections">
      {items.map((t, i) => (
        <button key={t} aria-pressed={i === value} onClick={() => change(i)}>
          {t}
        </button>
      ))}
    </div>
  );
}
function shuffle<T>(a: T[]) {
  const copy = a.slice();
  for (let n = copy.length - 1; n > 0; n--) {
    const j = Math.floor(Math.random() * (n + 1));
    [copy[n], copy[j]] = [copy[j], copy[n]];
  }
  return copy;
}
export function Study({ data, city, patch }: Props) {
  const [mode, setMode] = useState(0),
    [filter, setFilter] = useState(''),
    [cards, setCards] = useState<Question[]>([]),
    [index, setIndex] = useState(0),
    [answer, setAnswer] = useState(''),
    [score, setScore] = useState(0),
    [show, setShow] = useState(false),
    [choices, setChoices] = useState<string[]>([]),
    [error, setError] = useState('');
  const bank = [...questionsFor(city), ...data.custom];
  const pool = bank.filter((q) =>
    mode === 2 ? data.mistakes.includes(q.id) : !filter || q.topic === filter,
  );
  const q = cards[index];
  function next(list: Question[], i: number) {
    setIndex(i);
    setShow(false);
    setAnswer('');
    const item = list[i];
    if (item) setChoices(shuffle([item.correct, ...item.wrong]));
  }
  function start() {
    const list = shuffle(pool).slice(0, mode === 0 ? data.goal : pool.length);
    setCards(list);
    setScore(0);
    next(list, 0);
  }
  function submit(value: string) {
    setAnswer(value);
    const correct = value === q.correct,
      total = score + Number(correct);
    setScore(total);
    const mistakes = data.mistakes.filter((id) => id !== q.id);
    if (!correct) mistakes.push(q.id);
    patch({
      mistakes,
      ...(index + 1 === cards.length
        ? {
            attempts: [
              { day: today(), score: total, count: cards.length },
              ...data.attempts,
            ],
          }
        : {}),
    });
  }
  return (
    <>
      <h1>Nauka · {names[city]}</h1>
      <Tabs
        items={[
          'Symulator',
          'Fiszki',
          'Błędy (' + data.mistakes.length + ')',
          'Własne pytania',
        ]}
        value={mode}
        change={(i) => {
          setMode(i);
          setCards([]);
          setFilter('');
          setError('');
        }}
      />
      <section className="card panel">
        <small>
          Pytania treningowe · {bank.length} w profilu · bez oficjalnego progu
        </small>
        {mode === 3 ? (
          <>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget,
                  fields = new FormData(form);
                const [prompt, correct, alt, why, source] = [
                  'prompt',
                  'correct',
                  'alt',
                  'why',
                  'source',
                ].map((k) => String(fields.get(k)).trim());
                if (
                  !prompt ||
                  !correct ||
                  !alt ||
                  !why ||
                  alt === correct ||
                  !/^https?:\/\//.test(source)
                ) {
                  setError('Podaj różne odpowiedzi i link http lub https.');
                  return;
                }
                patch({
                  custom: [
                    ...data.custom,
                    {
                      id: crypto.randomUUID(),
                      topic: 'Własne',
                      prompt,
                      correct,
                      wrong: [alt],
                      why,
                      source,
                    },
                  ],
                });
                form.reset();
                setError('');
              }}
            >
              {Object.entries({
                prompt: 'Pytanie',
                correct: 'Prawidłowa odpowiedź',
                alt: 'Błędna odpowiedź',
                why: 'Wyjaśnienie',
                source: 'Adres źródła',
              }).map(([k, t]) => (
                <label key={k}>
                  {t}
                  <input
                    name={k}
                    required
                    type={k === 'source' ? 'url' : 'text'}
                  />
                </label>
              ))}
              {error}
              <button className="go">Dodaj pytanie</button>
            </form>
            {data.custom.map((x) => (
              <div className="line" key={x.id}>
                {x.prompt}
                <button
                  onClick={() =>
                    patch({
                      custom: data.custom.filter((v) => v !== x),
                      mistakes: data.mistakes.filter((id) => id !== x.id),
                    })
                  }
                >
                  Usuń
                </button>
              </div>
            ))}
          </>
        ) : !cards.length ? (
          <>
            {mode !== 2 && (
              <label>
                Zakres
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="">Wszystkie tematy</option>
                  {Array.from(new Set(bank.map((x) => x.topic))).map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            )}
            {mode === 0 && (
              <label>
                Pytania w sesji
                <select
                  value={data.goal}
                  onChange={(e) => patch({ goal: +e.target.value })}
                >
                  {[5, 10, 20, 30, 50].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            )}
            {pool.length ? (
              <button className="go" onClick={start}>
                {['Rozpocznij test', 'Pokaż fiszki', 'Powtórz błędy'][mode]} ·{' '}
                {mode === 0 ? Math.min(data.goal, pool.length) : pool.length}
              </button>
            ) : (
              <p>Brak błędów do powtórki.</p>
            )}
          </>
        ) : !q ? (
          <>
            <h2>
              {mode === 1
                ? 'Koniec fiszek'
                : 'Wynik · ' + score + ' / ' + cards.length}
            </h2>
            <button className="go" onClick={() => setCards([])}>
              Wróć do nauki
            </button>
          </>
        ) : (
          <>
            <div className="line">
              <small>
                {q.topic} · {index + 1} / {cards.length}
              </small>
              <button onClick={() => setCards([])}>Zakończ</button>
            </div>
            <h2>{q.prompt}</h2>
            {mode === 1
              ? !show && (
                  <button className="go" onClick={() => setShow(true)}>
                    Odkryj odpowiedź
                  </button>
                )
              : choices.map((v) => (
                  <button
                    className="choice"
                    key={v}
                    disabled={!!answer}
                    onClick={() => submit(v)}
                  >
                    {v}
                  </button>
                ))}
            {(answer || show) && (
              <>
                <p role="status">
                  <b>
                    {show
                      ? 'Odpowiedź'
                      : answer === q.correct
                        ? 'Dobrze'
                        : 'Poprawna odpowiedź'}{' '}
                    · {q.correct}
                  </b>
                </p>
                <p>{q.why}</p>
                <a href={q.source} target="_blank" rel="noreferrer">
                  Sprawdź źródło ↗
                </a>
                <div>
                  <button className="go" onClick={() => next(cards, index + 1)}>
                    {index + 1 === cards.length ? 'Podsumowanie' : 'Dalej'}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </section>
      {!!data.attempts.length && (
        <section className="card panel">
          <h2>Ostatnie wyniki</h2>
          {data.attempts.slice(0, 10).map((a, i) => (
            <div className="line" key={i}>
              {a.day}
              <b>
                {a.score} / {a.count}
              </b>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
function Timer() {
  const [limit, setLimit] = useState(0),
    [start, setStart] = useState(0),
    [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!start) return;
    const id = setInterval(() => {
      const t = Date.now() - start;
      if (limit && t >= limit) {
        setStart(0);
        setElapsed(limit);
      } else setElapsed(t);
    }, 50);
    return () => clearInterval(id);
  }, [start, limit]);
  return (
    <section className="card panel">
      <Tabs
        items={['Stoper', '30 s', '60 s', '120 s']}
        value={[0, 30000, 60000, 120000].indexOf(limit)}
        change={(i) => {
          setLimit([0, 30000, 60000, 120000][i]);
          setStart(0);
          setElapsed(0);
        }}
      />
      <div className="text-4xl font-mono">
        {((limit ? limit - elapsed : elapsed) / 1000).toFixed(2)} s
      </div>
      {limit > 0 && elapsed === limit && <p role="status">Czas minął</p>}
      <button
        className="go"
        onClick={() => {
          if (start) {
            setStart(0);
          } else {
            const t = limit && elapsed >= limit ? 0 : elapsed;
            setElapsed(t);
            setStart(Date.now() - t);
          }
        }}
      >
        {start ? 'Pauza' : 'Start'}
      </button>{' '}
      <button
        className="minor"
        onClick={() => {
          setElapsed(0);
          setStart(0);
        }}
      >
        Wyzeruj
      </button>
    </section>
  );
}
const exercises = [
  'Pompki · 30 s',
  'Siady z leżenia · 30 s',
  'Przysiady · 30 s',
  'Bieg 10 × 10 m · sekundy',
];
export function Fitness({ data, city, patch }: Props) {
  const [mode, setMode] = useState(0),
    [w, set] = useState<Workout>({
      values: [0, 0, 0, 0],
      front: false,
      back: false,
      day: today(),
    });
  const warsaw = city === 'warszawa',
    results = evaluate(w);
  return (
    <>
      <h1>Trening · {names[city]}</h1>
      <Tabs
        items={['Kalkulator', 'Stoper / Timer', 'Plan i technika', 'Dziennik']}
        value={mode}
        change={setMode}
      />
      {mode === 1 ? (
        <Timer />
      ) : (
        <section className="card panel">
          {mode === 0 ? (
            <>
              <h2>
                {warsaw
                  ? 'Próby według informatora 2026'
                  : 'Trening ogólnorozwojowy'}
              </h2>
              {warsaw ? (
                <a href={info} target="_blank" rel="noreferrer">
                  Warszawa · zasady prób ↗
                </a>
              ) : (
                <p>
                  Brak potwierdzonych norm lokalnych. Porównuj wyniki z własnym
                  dziennikiem.
                </p>
              )}
              <div className="pay-grid">
                {exercises.map((name, i) => (
                  <label key={name}>
                    {name}
                    <input
                      type="number"
                      min={0}
                      step={i === 3 ? 0.01 : 1}
                      value={w.values[i] || ''}
                      onChange={(e) =>
                        set({
                          ...w,
                          values: w.values.map((n, j) =>
                            i === j
                              ? Math.max(
                                  0,
                                  i === 3
                                    ? +e.target.value
                                    : Math.floor(+e.target.value),
                                )
                              : n,
                          ),
                        })
                      }
                    />
                    {warsaw && (
                      <small>
                        {['min. 18', 'min. 18', 'min. 22', 'maks. 34 s'][i]} ·{' '}
                        {results[i] ? 'OK' : 'do wykonania'}
                      </small>
                    )}
                  </label>
                ))}
              </div>
              {(['front', 'back'] as const).map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={w[k]}
                    onChange={(e) => set({ ...w, [k]: e.target.checked })}
                  />{' '}
                  Przewrót w {k === 'front' ? 'przód' : 'tył'} do pozycji
                  stojącej
                </label>
              ))}
              <h2>
                {warsaw
                  ? 'Spełnione wymagania · ' +
                    results.filter(Boolean).length +
                    ' / 6'
                  : 'Powtórzenia łącznie · ' +
                    w.values.slice(0, 3).reduce((a, b) => a + b, 0)}
              </h2>
              <button
                className="go"
                disabled={!w.values.some(Boolean) && !w.front && !w.back}
                onClick={() => {
                  patch({ logs: [{ ...w, day: today() }, ...data.logs] });
                  setMode(3);
                }}
              >
                Zapisz trening
              </button>
            </>
          ) : mode === 2 ? (
            <>
              <h2>Trzy sesje w tygodniu</h2>
              <p>
                Rozgrzewka przed każdą sesją · 5–10 minut marszu i mobilizacji.
                Zostaw dzień odpoczynku między sesjami.
              </p>
              <p>
                <b>1 · Siła</b> — trzy spokojne serie po 6–10 pompek, siadów i
                przysiadów. Utrzymuj stabilny tułów, odpocznij minutę między
                seriami.
              </p>
              <p>
                <b>2 · Zwrotność</b> — na suchej nawierzchni wyznacz odcinek 10
                m. Przećwicz hamowanie i zmianę kierunku w czterech krótkich
                seriach.
              </p>
              <p>
                <b>3 · Pomiar</b> — wykonaj próby ze stoperem, porównaj z
                dziennikiem. Przewroty ćwicz na macie pod opieką instruktora.
                Przerwij przy bólu.
              </p>
            </>
          ) : (
            <>
              <h2>Dziennik treningów</h2>
              {!data.logs.length && <p>Wpisz pierwszy wynik w kalkulatorze.</p>}
              {data.logs.map((x, i) => (
                <div key={i}>
                  <div className="line">
                    <b>
                      {x.day}
                      {warsaw
                        ? ' · ' + evaluate(x).filter(Boolean).length + '/6'
                        : ''}
                    </b>
                    <button
                      onClick={() =>
                        patch({ logs: data.logs.filter((_, j) => i !== j) })
                      }
                    >
                      Usuń
                    </button>
                  </div>
                  <p>
                    {x.values
                      .map(
                        (v, j) =>
                          exercises[j].split(' ·')[0] + ' ' + (v || '—'),
                      )
                      .join(' · ')}{' '}
                    · przewroty {Number(x.front) + Number(x.back)}/2
                  </p>
                </div>
              ))}
            </>
          )}
        </section>
      )}
    </>
  );
}
