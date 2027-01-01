import { useState } from 'react';
import { sopScore, type SopState } from '../lib/sop';
import './salary.css';
const site = 'https://www.sop.gov.pl/pl/dolacz-do-sop/funkcjonariusz-sop/';
const docs = [
  'Podanie o przyjęcie do SOP',
  'CV',
  'Kwestionariusz drukowanymi literami i kolorowe zdjęcie 3,5 × 4,5 cm',
  'Kopie aktu urodzenia i odpowiednich aktów stanu cywilnego rodziny',
  'Kopia świadectwa ukończenia szkoły średniej i dokumentów dalszej edukacji',
  'Zaświadczenie WCR lub odpowiednie strony książeczki wojskowej, jeśli wymagane',
  'Kopie świadectw pracy lub służby, jeśli dotyczy',
  'Kopie dodatkowych uprawnień, jeśli dotyczy',
];
const stages = [
  'I · Złożenie dokumentów',
  'I · Rozmowa kwalifikacyjna',
  'II · Test wiedzy',
  'II · Badanie psychologiczne',
  'II · Test sprawności',
  'II · Weryfikacja danych',
  'II · Postępowanie sprawdzające i poświadczenie bezpieczeństwa',
  'II · Komisja lekarska',
  'II · Badanie psychofizjologiczne',
];
const questions: [string, string, string, string, number, string][] = [
  [
    'Kto sprawuje w Polsce władzę ustawodawczą?',
    'Rada Ministrów',
    'Sejm i Senat',
    'Prezydent RP',
    1,
    'Art. 10 Konstytucji oddziela ustawodawstwo od władzy wykonawczej.',
  ],
  [
    'Który akt jest najwyższym prawem RP?',
    'Konstytucja',
    'Rozporządzenie',
    'Ustawa budżetowa',
    0,
    'Wynika to z art. 8 Konstytucji RP.',
  ],
  [
    'Kto jest przedstawicielem Rady Ministrów w województwie?',
    'Marszałek',
    'Starosta',
    'Wojewoda',
    2,
    'Art. 152 Konstytucji RP wskazuje wojewodę.',
  ],
  [
    'Która formacja chroni m.in. Prezydenta RP?',
    'SOP',
    'Służba Więzienna',
    'Straż Miejska',
    0,
    'Ochronę najważniejszych osób w państwie reguluje art. 3 ustawy o SOP.',
  ],
  [
    'Którą formację zastąpiła SOP w 2018 r.?',
    'UOP',
    'BOR',
    'Straż Marszałkowską',
    1,
    'SOP przejęła zadania Biura Ochrony Rządu.',
  ],
  [
    'Kto odpowiada za ochronę granicy państwowej na lądzie i morzu?',
    'Straż Graniczna',
    'SOP',
    'Straż gminna',
    0,
    'To zadanie SG według art. 1 ustawy o Straży Granicznej.',
  ],
  [
    'Który numer alarmowy jest wspólny dla UE?',
    '997',
    '999',
    '112',
    2,
    'Numer 112 działa we wszystkich państwach UE.',
  ],
  [
    'Który organ uchwala budżet państwa?',
    'Sejm',
    'NBP',
    'Trybunał Stanu',
    0,
    'Art. 219 Konstytucji RP przewiduje ustawę budżetową.',
  ],
  [
    'Co oznacza inflacja?',
    'Spadek bezrobocia',
    'Wzrost ogólnego poziomu cen',
    'Wzrost kursu jednej waluty',
    1,
    'Zmiana ceny jednego produktu nie wystarcza do oceny inflacji.',
  ],
  [
    'Jak długo trwa kadencja Prezydenta RP?',
    '4 lata',
    '6 lat',
    '5 lat',
    2,
    'Art. 127 Konstytucji określa pięcioletnią kadencję.',
  ],
];
export function SopView({
  data,
  save,
}: {
  data: SopState;
  save: (data: SopState) => void;
}) {
  const patch = (change: Partial<SopState>) => save({ ...data, ...change });
  const [answers, set] = useState<number[]>([]);
  const n = answers.length;
  const q = questions[n];
  const score = answers.filter((a, i) => a === questions[i][4]).length;
  const points = data.points ?? {};
  const ageBonus = (data.age ?? 22) <= 30 ? 1 : 0;
  const values = data.results ?? [0, 0, 0, 0];
  const r = sopScore(!!data.woman, data.age ?? 22, values);
  function checklist(key: string, items: string[]) {
    return (
      <>
        <progress
          max={items.length}
          value={items.filter((_, i) => data.done?.[key + i]).length}
        />
        {items.map((label, i) => (
          <label className="pay-check" key={label}>
            <input
              type="checkbox"
              checked={!!data.done?.[key + i]}
              onChange={(e) =>
                patch({ done: { ...data.done, [key + i]: e.target.checked } })
              }
            />
            {label}
          </label>
        ))}
      </>
    );
  }
  return (
    <div className="pay career space-y-4">
      <h1 className="text-2xl font-bold">Rekrutacja do SOP</h1>
      <section className="card p-4 space-y-3">
        <h3>Warunki przyjęcia</h3>
        <p>
          Wyłącznie obywatelstwo polskie, pełnia praw publicznych,
          nieposzlakowana opinia i brak prawomocnego skazania za przestępstwo
          lub przestępstwo skarbowe. Minimum wykształcenie średnie lub średnie
          branżowe.
        </p>
        <p>
          Wymagane są zdolność fizyczna i psychiczna, gotowość do dyscypliny i
          rękojmia zachowania tajemnicy. Obowiązują wyłączenia dotyczące organów
          bezpieczeństwa z lat 1944–1990.
        </p>
        <a href={site + 'informacje-dla-kandydatow'}>Pełne wymagania SOP</a>
      </section>
      <details className="card p-4 space-y-2">
        <summary>Dokumenty i kontakt</summary>
        <p>
          Osobiście lub pocztą do SOP, ul. Podchorążych 38, 00-463 Warszawa.
          Rekrutacja <a href="tel:+48226065075">22 606 50 75</a>.
        </p>
        <p className="pay-warning">
          Ankietę bezpieczeństwa osobowego złóż dopiero na dalszym etapie.
        </p>
        {checklist('doc', docs)}
        <a href={site + 'wymagane-dokumenty'}>
          Formularze i szczegóły dotyczące kopii
        </a>
      </details>
      <details className="card p-4 space-y-2">
        <summary>Przebieg rekrutacji</summary>
        {checklist('stage', stages)}
        <p>
          Rozmowa trwa do 30 minut. Próg wynosi 7/12 pkt. Za wiedzę można zdobyć
          20 pkt bez progu eliminacyjnego, za sprawność 12 pkt. Możliwe jest
          dodatkowe badanie na obecność środków odurzających. O wyniku
          postępowania SOP zawiadamia pisemnie.
        </p>
        <a href={site + 'etapy-rekrutacji'}>
          Etapy, film z prób i zasady przyjęcia
        </a>
      </details>
      <section className="card p-4 space-y-3">
        <h3>Wiedza · trening SOP</h3>
        <small>
          Autorskie pytania na podstawie zakresu z § 13 rozporządzenia. Wynik
          nie wchodzi do rankingu. Rekord {data.best ?? 0}/10.
        </small>
        {q ? (
          <>
            <progress max={10} value={n} />
            <p>
              {n + 1}. {q[0]}
            </p>
            {q.slice(1, 4).map((a, i) => (
              <button
                className="pay-btn w-full"
                key={i}
                onClick={() => {
                  set([...answers, i]);
                  if (n === 9)
                    patch({
                      best: Math.max(
                        data.best ?? 0,
                        score + Number(i === q[4]),
                      ),
                    });
                }}
              >
                {a}
              </button>
            ))}
          </>
        ) : (
          <>
            <h3>Wynik {score}/10</h3>
            <button className="pay-btn" onClick={() => set([])}>
              Nowa próba
            </button>
          </>
        )}
        {answers
          .map((a, i) => (
            <div
              className={a === questions[i][4] ? 'pay-status' : 'pay-warning'}
              key={i}
            >
              {i + 1}. {questions[i][1 + questions[i][4]]} · {questions[i][5]}
            </div>
          ))
          .reverse()}
      </section>
      <section className="card p-4 space-y-3">
        <h3>Sprawność SOP</h3>
        <p>
          Zaświadczenie o braku przeciwwskazań do ćwiczeń wystawione
          najwcześniej 14 dni przed testem. Po indywidualnej rozgrzewce wykonaj
          próby w podanej kolejności w jednym dniu.
        </p>
        <div className="pay-grid">
          <label>
            Normy
            <select
              value={data.woman ? 'k' : 'm'}
              onChange={(e) => patch({ woman: e.target.value === 'k' })}
            >
              <option value="m">Mężczyźni</option>
              <option value="k">Kobiety</option>
            </select>
          </label>
          <label>
            Wiek w dniu próby
            <input
              type="number"
              value={data.age ?? 22}
              min={18}
              max={100}
              onChange={(e) =>
                patch({
                  age: Math.max(0, Math.min(100, Math.floor(+e.target.value))),
                })
              }
            />
          </label>
        </div>
        {r.trials.map((t) => (
          <label key={t.i}>
            {t.label} · {t.score} pkt
            <input
              type="number"
              min={0}
              step={t.i < 2 ? 1 : 0.1}
              value={values[t.i] || ''}
              onChange={(e) => {
                const next = [...values];
                next[t.i] = Math.max(
                  0,
                  t.i < 2 ? Math.floor(+e.target.value) : +e.target.value,
                );
                patch({ results: next });
              }}
            />
            <small>
              {t.limits.map((v, i) => v + ' → ' + r.points[i]).join(' · ')}
            </small>
          </label>
        ))}
        <div className={r.pass ? 'pay-status' : 'pay-warning'}>
          {r.total}/12 pkt · {r.pass ? 'zaliczone' : 'brak zaliczenia'}. Minimum{' '}
          {r.minimum} pkt i co najmniej 0,5 pkt z każdej próby.
        </div>
        <a href="https://eli.gov.pl/eli/DU/2023/496/ogl">
          Dz.U. 2023 poz. 496 · § 22–24 i załącznik 6
        </a>
      </section>
      <details className="card p-4 space-y-3">
        <summary>Ranking SOP · szacunek</summary>
        <small>
          Uzupełnij wyniki egzaminacyjne. Trening z tej strony nie zastępuje
          testu wiedzy. Preferencje licz raz w danej kategorii.
        </small>
        {(
          [
            ['knowledge', 'Test wiedzy', 20],
            ['talk', 'Rozmowa', 12],
            [
              'school',
              'Wykształcenie · licencjat 1, magister 2, wskazane kierunki 3',
              3,
            ],
            ['rank', 'Stopień · podoficerski 1, chorąży 2, oficerski 3', 3],
          ] as const
        ).map(([id, title, max]) => (
          <label key={id}>
            {title}
            <select
              value={points[id] ?? 0}
              onChange={(e) =>
                patch({ points: { ...points, [id]: +e.target.value } })
              }
            >
              {Array.from({ length: max + 1 }, (_, v) => (
                <option key={v} value={v}>
                  {v} pkt
                </option>
              ))}
            </select>
          </label>
        ))}
        {[
          'Język obcy B1 lub wyżej z dokumentem',
          'Doktor lub radca prawny',
          'Uprawnienia inspektora z wykazu',
          'Klasa mundurowa spełniająca warunki',
          'Ratownik lub ratownik medyczny',
          'Instruktor sportu z wykazu',
          'Uprawnienia wodne lub lotnicze z wykazu',
          'Prawo jazdy kat. C lub wyższej',
          'Instruktor nauki jazdy min. B',
          'Kadra narodowa · osiągnięcia',
          'Wzrost powyżej 175 cm',
        ].map((label, i) => {
          const v = i === 0 ? 2 : i === 1 ? 3 : 1;
          return (
            <label className="pay-check" key={label}>
              <input
                type="checkbox"
                checked={!!points[i]}
                onChange={(e) =>
                  patch({
                    points: { ...points, [i]: e.target.checked ? v : 0 },
                  })
                }
              />
              {label} (+{v})
            </label>
          );
        })}
        <p>
          Sprawność {r.total} pkt · wiek {ageBonus} pkt
        </p>
        <div className="pay-status">
          Suma z preferencjami ·{' '}
          {r.total +
            ageBonus +
            Object.values(points).reduce((a, b) => a + b, 0)}{' '}
          pkt
        </div>
        {(!r.pass || (points.talk ?? 0) < 7) && (
          <small>
            Sprawdź wymagane minimum ze sprawności i rozmowy. Suma nie przesądza
            o przyjęciu.
          </small>
        )}
        <a href="https://eli.gov.pl/eli/DU/2023/496/ogl">
          Zweryfikuj kwalifikacje · § 26 i załącznik 7
        </a>
      </details>
      <a href={site}>Aktualne nabory i informacje SOP</a>
    </div>
  );
}
