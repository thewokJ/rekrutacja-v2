import { useEffect, useState } from 'react';
import '../views/salary.css';

const phrases = [
  ['Paszport', 'Passport', 'Reisepass', 'Паспорт'],
  [
    'Dokąd Pan jedzie?',
    'Where are you going?',
    'Wohin fahren Sie?',
    'Куда вы едете?',
  ],
  [
    'Proszę poczekać.',
    'Please wait.',
    'Bitte warten Sie.',
    'Подождите, пожалуйста.',
  ],
  ['Cel podróży', 'Purpose of travel', 'Reisezweck', 'Цель поездки'],
  ['Granica', 'Border', 'Grenze', 'Граница'],
  ['Bagaż', 'Luggage', 'Gepäck', 'Багаж'],
  [
    'Czy potrzebuje Pan pomocy?',
    'Do you need help?',
    'Brauchen Sie Hilfe?',
    'Вам нужна помощь?',
  ],
  ['Data urodzenia', 'Date of birth', 'Geburtsdatum', 'Дата рождения'],
  [
    'Dokument tożsamości',
    'Identity document',
    'Ausweis',
    'Удостоверение личности',
  ],
  [
    'Proszę otworzyć bagażnik.',
    'Please open the boot.',
    'Öffnen Sie bitte den Kofferraum.',
    'Откройте багажник, пожалуйста.',
  ],
  [
    'Jak długo zostaje Pani w Polsce?',
    'How long are you staying in Poland?',
    'Wie lange bleiben Sie in Polen?',
    'Как долго вы останетесь в Польше?',
  ],
  [
    'Dziękuję za współpracę.',
    'Thank you for your cooperation.',
    'Danke für Ihre Mitarbeit.',
    'Спасибо за сотрудничество.',
  ],
];
function random(n: number) {
  return Math.floor(Math.random() * n);
}
function mix<T>(a: T[]) {
  const result = [...a];
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function Language() {
  const [lang, setLang] = useState(1);
  const [round, setRound] = useState(() =>
    mix(phrases).map((q) => ({
      q,
      choices: mix([q, ...mix(phrases.filter((v) => v !== q)).slice(0, 3)]),
    })),
  );
  const [answers, setAnswers] = useState<string[][]>([]);
  const idx = answers.length;
  const next = round[idx];
  return (
    <section className="card p-4 space-y-3">
      <h3>Języki SG · trening</h3>
      <div className="sections">
        {['Angielski', 'Niemiecki', 'Rosyjski'].map((l, i) => (
          <button
            key={l}
            aria-pressed={lang === i + 1}
            onClick={() => {
              setLang(i + 1);
              setAnswers([]);
              setRound(mix(round));
            }}
          >
            {l}
          </button>
        ))}
      </div>
      <small>
        Autorskie ćwiczenie słownictwa. Wybierz polskie znaczenie. Wynik{' '}
        {answers.filter((a, i) => a === round[i].q).length}/{round.length}.
      </small>
      {next ? (
        <>
          <b>
            {idx + 1}. {next.q[lang]}
          </b>
          {next.choices.map((a) => (
            <button
              className="pay-btn w-full"
              key={a[0]}
              onClick={() => setAnswers([...answers, a])}
            >
              {a[0]}
            </button>
          ))}
        </>
      ) : (
        <button
          className="pay-btn"
          onClick={() => {
            setAnswers([]);
            setRound(mix(round));
          }}
        >
          Powtórz
        </button>
      )}
      {answers
        .map((a, i) => (
          <p
            key={i}
            className={a === round[i].q ? 'pay-status' : 'pay-warning'}
          >
            {round[i].q[lang]} · {round[i].q[0]}
          </p>
        ))
        .reverse()}
    </section>
  );
}
function Reaction() {
  const [stage, set] = useState<'start' | 'wait' | 'click'>('start');
  const [time, start] = useState(0);
  const [result, show] = useState('');
  useEffect(() => {
    if (stage !== 'wait') return;
    const t = setTimeout(
      () => {
        start(performance.now());
        set('click');
      },
      1300 + random(3000),
    );
    return () => clearTimeout(t);
  }, [stage]);
  return (
    <>
      <button
        className={stage === 'click' ? 'pay-total w-full' : 'pay-btn w-full'}
        onClick={() => {
          if (stage === 'start') {
            show('');
            set('wait');
          } else {
            show(
              stage === 'wait'
                ? 'Za wcześnie. Spróbuj ponownie.'
                : Math.round(performance.now() - time) + ' ms',
            );
            set('start');
          }
        }}
      >
        {stage === 'click'
          ? 'Teraz!'
          : stage === 'start'
            ? 'Rozpocznij próbę refleksu'
            : 'Poczekaj na sygnał…'}
      </button>
      <p aria-live="polite">{result}</p>
    </>
  );
}
function puzzle(mode: number) {
  const a = 2 + random(15),
    d = 2 + random(6);
  const code = Array.from({ length: 6 }, () => random(10)).join('');
  const digits = Array.from({ length: 36 }, () => random(6));
  return mode === 0
    ? {
        text:
          'Ile cyfr 3 widzisz? ' + digits.join('').match(/.{6}/g)!.join(' '),
        answer: String(digits.filter((x) => x === 3).length),
      }
    : mode === 1
      ? { text: 'Zapamiętaj ' + code, answer: code }
      : {
          text:
            'Uzupełnij ciąg ' +
            [0, 1, 2, 3].map((i) => a + i * d).join(', ') +
            ', …',
          answer: String(a + 4 * d),
        };
}
function Challenge({ mode }: { mode: number }) {
  const [task, replace] = useState(() => puzzle(mode));
  const [hidden, hide] = useState(false);
  const [input, write] = useState('');
  const [done, finish] = useState(false);
  useEffect(() => {
    if (mode !== 1) return;
    const t = setTimeout(() => hide(true), 3500);
    return () => clearTimeout(t);
  }, [mode, task]);
  return (
    <div className="space-y-2">
      <p className="font-mono">
        {hidden ? 'Wpisz zapamiętany kod' : task.text}
      </p>
      {(mode !== 1 || hidden) && (
        <label>
          Odpowiedź
          <input
            inputMode="numeric"
            value={input}
            disabled={done}
            onChange={(e) => write(e.target.value)}
          />
        </label>
      )}
      {done ? (
        <>
          <p className={input === task.answer ? 'pay-status' : 'pay-warning'}>
            {input === task.answer ? 'Dobrze!' : 'Poprawnie · ' + task.answer}
          </p>
          <button
            className="pay-btn"
            onClick={() => {
              hide(false);
              replace(puzzle(mode));
              finish(false);
              write('');
            }}
          >
            Kolejne zadanie
          </button>
        </>
      ) : (
        <button
          className="pay-btn"
          disabled={!input}
          onClick={() => finish(true)}
        >
          Sprawdź
        </button>
      )}
    </div>
  );
}
export function Exercises() {
  const [mode, set] = useState(0);
  return (
    <div className="pay space-y-4">
      <Language />
      <section className="card p-4 space-y-3">
        <h3>Trening poznawczy</h3>
        <small>Ćwiczenia treningowe bez oceny psychologicznej.</small>
        <div className="sections">
          {['Koncentracja', 'Pamięć', 'Logika', 'Refleks'].map((v, i) => (
            <button key={v} aria-pressed={mode === i} onClick={() => set(i)}>
              {v}
            </button>
          ))}
        </div>
        {mode === 3 ? <Reaction /> : <Challenge key={mode} mode={mode} />}
      </section>
    </div>
  );
}
