import { StudyPresets } from '../components/StudyPresets';
import { cityStudyPreset } from '../lib/studyPresets';
import { useState } from 'react';
import { formatPln as zl } from '../lib/salaryCalculator';
import {
  cities,
  floorFor,
  jobs,
  names,
  offer,
  pay,
  payDefaults,
  law,
  type City,
  type Pay,
  type Profiles,
  type Props,
} from './model';
import '../views/salary.css';
import { Tabs } from './Practice';
function Summary({ city, p }: { city: City; p: Pay }) {
  const r = pay(p);
  if (!p.base)
    return (
      <section className="card panel">
        <h2>{names[city]}</h2>Uzupełnij wynagrodzenie zasadnicze lub wybierz
        symulację z minimum krajowym dla stanowiska.
      </section>
    );
  return (
    <div className="space-y-3 min-w-0">
      <section className="pay-total">
        <p>{names[city]} · netto / miesiąc pracy</p>
        <strong>{zl(r.monthly)}</strong>
        <p className="text-xs">
          {jobs[p.job]} · {p.months} mies. pracy ·{' '}
          {p.job === 0 && p.base === 4950
            ? 'płaca minimalna 2027'
            : p.base === floorFor(city, p.job)
              ? 'minimum kategorii 2026'
              : city === 'warszawa' && p.job === 0 && p.base === 7200
                ? 'podstawa z oferty 979'
                : 'własna podstawa'}
        </p>
        <div className="pay-grid">
          <div>
            Średnio / 12 mies.<b>{zl(r.average)}</b>
          </div>
          <div>
            Rocznie netto<b>{zl(r.annual)}</b>
          </div>
        </div>
        <div className="pay-row">
          Brutto / miesiąc<b>{zl(r.gross)}</b>
        </div>
        <div className="pay-row">
          Dodatki brutto / miesiąc<b>{zl(r.gross - p.base)}</b>
        </div>
        <div className="pay-row">
          Dodatki brutto / rok<b>{zl(r.total - p.base * p.months)}</b>
        </div>
      </section>
      <section className="card panel">
        <h3>Próg podatkowy</h3>
        <div role="status" className={r.excess ? 'pay-warning' : 'pay-status'}>
          {r.excess
            ? 'Przekroczony próg PIT · 32% od ' + zl(r.excess)
            : 'Do progu 32% · ' + zl(120000 - r.base)}
        </div>
        <progress
          value={Math.min(120000, r.base)}
          max={120000}
          aria-label="Wykorzystanie progu PIT"
        />
        <p>
          Roczna podstawa PIT · {zl(r.base)}. 32% tylko od nadwyżki ponad 120
          000 zł.
        </p>
        {p.young && (
          <p>
            Ulga dla młodych · {zl(r.exempt)} z 85 528 zł
            {r.exempt === 85528 ? ' · limit wykorzystany' : ''}
          </p>
        )}
        <details>
          <summary>Rozliczenie</summary>
          {Object.entries({
            'Stażowe / mies.': (p.base * r.seniority) / 100,
            'Nocne / mies.': r.night,
            'Trzynastka brutto': r.thirteenth,
            'Jubileuszowa brutto': r.jubilee,
            'Brutto za rok': r.total,
            'ZUS pracownika': -r.zus,
            Zdrowotna: -r.health,
            'PIT za rok': -r.pit,
            'PPK pracownika': -r.ppk,
            'Świadczenia netto': p.social,
          }).map(([k, v]) => (
            <div key={k} className="pay-row">
              {k}
              <b>{zl(v)}</b>
            </div>
          ))}
        </details>
      </section>
    </div>
  );
}
export function Salary({
  city,
  data,
  patch,
  profiles,
}: { profiles: Profiles } & Props) {
  const [mode, setMode] = useState(0),
    p = data.salary;
  const change = (x: Partial<Pay>) => patch({ salary: { ...p, ...x } });
  function field(
    k: keyof Pay,
    label: string,
    min = 0,
    max = 1000000,
    int = false,
  ) {
    return (
      <label key={k}>
        {label}
        <input
          type="number"
          step={int ? 1 : 0.01}
          min={min}
          max={max}
          inputMode="decimal"
          placeholder="0"
          value={Number(p[k]) || ''}
          onFocus={(e) => e.target.select()}
          onChange={(e) =>
            change({
              [k]: Math.max(
                min,
                Math.min(
                  max,
                  int ? Math.floor(+e.target.value) : +e.target.value,
                ),
              ),
            })
          }
        />
      </label>
    );
  }
  function check(k: keyof Pay, label: string) {
    return (
      <label>
        <input
          type="checkbox"
          checked={!!p[k]}
          onChange={(e) => change({ [k]: e.target.checked })}
        />{' '}
        {label}
      </label>
    );
  }
  const sorted = cities
    .filter((c) => profiles[c].salary.base)
    .map((c) => pay(profiles[c].salary).annual)
    .sort((a, b) => a - b);
  const student = cityStudyPreset(city, p, 'student');
  const graduate = cityStudyPreset(city, p, 'graduate');
  const local = city === 'warszawa' && p.job === 0;
  return (
    <div className="pay space-y-4">
      <h1>Kalkulator wynagrodzeń</h1>
      <Tabs
        items={[names[city], 'Porównaj miasta']}
        value={mode}
        change={setMode}
      />
      {mode ? (
        <>
          {sorted.length > 1 && (
            <h2>
              Różnica roczna netto · {zl(sorted[sorted.length - 1] - sorted[0])}
            </h2>
          )}
          <small>
            Najwyższy i najniższy wynik z uzupełnionych profili. Zmień miasto w
            górnym pasku, aby edytować założenia.
          </small>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {cities.map((c) => (
              <Summary key={c} city={c} p={profiles[c].salary} />
            ))}
          </div>
        </>
      ) : (
        <div className="pay-layout">
          <Summary city={city} p={p} />
          <div className="space-y-3 min-w-0">
            <section className="card panel">
              <h2>Umowa o pracę · {names[city]}</h2>
              <StudyPresets
                student={{
                  amount: pay(student).monthly,
                  description: 'Aplikant · studia równolegle z pracą',
                }}
                graduate={{
                  amount: pay(graduate).monthly,
                  description: 'Młodszy inspektor · po objęciu stanowiska',
                }}
                note="Porównanie według minimów kategorii z 2026 r. z uwzględnieniem płacy minimalnej 2027, bez stażu i dodatków. To nie są lokalne oferty. Wpisz faktyczną podstawę i staż pracy."
                apply={(stage) =>
                  patch({ salary: stage === 'student' ? student : graduate })
                }
              />
              <label>
                Stanowisko
                <select
                  value={p.job}
                  onChange={(e) => {
                    const job = +e.target.value;
                    change({
                      job,
                      base: job === 0 ? payDefaults(city).base : 0,
                    });
                  }}
                >
                  {jobs.map((name, i) => (
                    <option value={i} key={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              {local ? (
                <p>
                  <a href={offer} target="_blank" rel="noreferrer">
                    Ogłoszenie 979
                  </a>{' '}
                  · 7200 zł podstawy podczas szkolenia. Po egzaminie pierwsza
                  premia 300 zł, kolejne zależą od oceny.
                </p>
              ) : (
                <p>
                  Brak potwierdzonej oferty dla tego stanowiska. Podaj kwotę z
                  ogłoszenia lub użyj symulacji.
                </p>
              )}
              {field('base', 'Zasadnicze brutto (zł)')}
              <button
                className="minor"
                onClick={() =>
                  change({ base: local ? 7200 : floorFor(city, p.job) })
                }
              >
                {local
                  ? 'Przywróć 7200 zł'
                  : 'Użyj minimum kategorii 2026 · ' +
                    zl(floorFor(city, p.job))}
              </button>
              {p.base > 0 && p.base < floorFor(city, p.job) && (
                <p className="pay-warning">
                  Poniżej minimum kategorii 2026 dla pełnego etatu.
                </p>
              )}
              {p.base > 0 &&
                p.base + p.functional + p.special + p.bonus < 4950 && (
                  <p className="pay-warning">
                    Sprawdź wyrównanie do płacy minimalnej 2027 (4950 zł).
                    Kalkulator go nie dolicza.
                  </p>
                )}
              <div className="pay-grid">
                {field('years', 'Zaliczony staż (lata)', 0, 70, true)}
                {field('months', 'Miesiące pracy', 1, 12, true)}
              </div>
              {check('young', 'Ulga dla młodych · poniżej 26 lat')}
              <label>
                PPK pracownika
                <select
                  value={p.ppk}
                  onChange={(e) => change({ ppk: +e.target.value })}
                >
                  {[0, 2, 3, 4].map((v) => (
                    <option key={v} value={v}>
                      {v ? v + '%' : 'Bez PPK'}
                    </option>
                  ))}
                </select>
              </label>
            </section>
            <details className="card panel" open>
              <summary>Dodatki miesięczne brutto</summary>
              <p>Stażowe · {pay(p).seniority}% podstawy</p>
              <div className="pay-grid">
                {field('bonus', 'Premia (zł)')}
                {field('functional', 'Funkcyjny (zł)')}
                {field('special', 'Specjalny (zł)')}
                {field('other', 'Pozostałe (zł)')}
                {field('night', 'Godziny nocne', 0, 744)}
                {field('hours', 'Nominał godzin', 1, 744, true)}
                {field('ot', 'Nadgodziny (zł)')}
                {field('holiday', 'Niedziele i święta (zł)')}
              </div>
              <small>
                Nocne według 20% stawki godzinowej z minimum 2027. Wpisz tylko
                faktyczne dopłaty, bez czasu odebranego w zamian i bez
                powtarzania kwot.
              </small>
            </details>
            <details className="card panel">
              <summary>Świadczenia roczne</summary>
              {check('thirteen', 'Trzynastka · 8,5%')}
              {p.thirteen && (
                <>
                  {check('manual13', 'Własna kwota trzynastki')}
                  {p.manual13 && field('annual', 'Trzynastka brutto (zł)')}
                  <small>
                    Domyślnie od 6 miesięcy. Przy wyjątkach, absencjach lub
                    zmianach podstawy wpisz faktyczną kwotę.
                  </small>
                </>
              )}
              {check('jubilee', 'Jubileusz w tym roku')}
              {p.jubilee && (
                <>
                  {field(
                    'jubileeBase',
                    'Podstawa jubileuszowej (0 = stałe miesięczne)',
                  )}
                  <small>
                    Po 20, 25, 30, 35, 40 lub 45 latach. Ustaw staż osiągnięty w
                    roku nagrody.
                  </small>
                </>
              )}
              {field('award', 'Nagrody oskładkowane brutto (zł)')}
              {field('social', 'Socjalne i ekwiwalenty po potrąceniach (zł)')}
            </details>
            <button
              className="minor"
              onClick={() => patch({ salary: payDefaults(city) })}
            >
              Reset płac · {names[city]}
            </button>
          </div>
        </div>
      )}
      <details className="card panel">
        <summary>Założenia i źródła</summary>
        <p>
          Szacunek dla pełnego etatu i stałych warunków. Zwykła wypłata uśrednia
          PIT bez nagród. Trzynastkę przypisujemy do roku pracy, choć wypłata
          zwykle następuje w kolejnym. Zakładamy pełne przepracowanie wskazanych
          miesięcy i wliczamy regularne składniki do jej podstawy.
        </p>
        <p>
          ZUS pracownika 9,76% + 1,5% + 2,45%, zdrowotna 9% po ZUS, koszty 250
          zł/mies., 3600 zł zmniejszenia PIT, bez innych dochodów i limitu
          trzydziestokrotności. Przy PPK wpłata pracodawcy 1,5% w przychodzie.
          Jubileuszowa bez ZUS. Kwoty netto poza podstawą.
        </p>
        {Object.entries({
          Stanowiska: '2024/1638',
          'Kategorie 2026': '2026/246',
          'Minimum 2027': '2026/1213',
          'Staż i nagrody': '2024/1135',
          Trzynastka: '2025/560',
          PIT: '2026/592',
          'Kodeks pracy': '1974/141',
        }).map(([label, id]) => (
          <a key={id} href={law(id)} target="_blank" rel="noreferrer">
            {label} ↗{' '}
          </a>
        ))}
      </details>
    </div>
  );
}
