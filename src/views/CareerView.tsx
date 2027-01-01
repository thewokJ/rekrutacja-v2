import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip,
} from 'recharts';
import { counties } from '../data/housing';
import type { SalaryFormState } from '../data/salaryTables';
import { formatPln as pln } from '../lib/salaryCalculator';
import {
  initialCareer,
  paymentCalendar,
  forecast,
  services,
  names,
  colors,
  costs,
  pension,
  total,
  type Career,
  type Service,
} from '../lib/career';

function Rows({
  label,
  read,
}: {
  label: string;
  read: (key: Service) => number;
}) {
  return (
    <div className="career-values" aria-label={label}>
      {services.map((key) => (
        <div key={key}>
          <span>{names[key]}</span>
          <b>{pln(read(key))}</b>
        </div>
      ))}
    </div>
  );
}
export function CareerView({
  form,
  onChange,
}: {
  form: SalaryFormState;
  onChange: (value: SalaryFormState) => void;
}) {
  const c = useMemo(
    () => ({
      ...initialCareer,
      county: form.comparison?.county || initialCareer.county,
      ...form.career,
    }),
    [form],
  );
  const patch = (data: Partial<Career>) =>
    onChange({ ...form, career: { ...c, ...data } });
  const [year, setYear] = useState(5);
  const [metric, setMetric] = useState<'monthly' | 'annual'>('monthly');
  const rows = useMemo(() => forecast(c), [c]);
  const alternative = useMemo(
    () => forecast({ ...c, studies: !c.studies }),
    [c],
  );
  const noPromotion = useMemo(
    () => (c.promotions ? forecast({ ...c, promotions: false }) : rows),
    [c, rows],
  );
  const row = rows[year];
  const expenses = (Object.keys(costs) as (keyof typeof costs)[]).reduce(
    (s, k) => s + c[k],
    0,
  );
  function numberSelect(
    label: string,
    key: 'age' | 'retirement' | 'delay',
    min: number,
    max: number,
  ) {
    return (
      <label>
        {label}
        <select
          value={c[key]}
          onChange={(e) => patch({ [key]: Number(e.target.value) })}
        >
          {Array.from({ length: max - min + 1 }, (_, i) => (
            <option key={i} value={min + i}>
              {min + i}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="career space-y-4">
      <section className="card p-4 space-y-3">
        <h2 className="text-xl font-bold">Symulator kariery</h2>
        <small>
          Od przyjęcia do służby do 35 lat stażu. To oddzielna symulacja w
          stałych stawkach z 2026 r. Bez prognoz inflacji ani przyszłych
          podwyżek.
        </small>
        <div className="pay-grid">
          {numberSelect('Wiek na starcie', 'age', 18, 60)}
          <label>
            Miasto lub powiat
            <select
              value={c.county}
              onChange={(e) => patch({ county: e.target.value })}
            >
              {counties.map(([id, n]) => (
                <option key={id} value={id}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Ścieżka w SG i Policji
          <select
            value={c.studies ? 'study' : 'course'}
            onChange={(e) => patch({ studies: e.target.value === 'study' })}
          >
            <option value="course">Kurs i służba</option>
            <option value="study">
              Studia mundurowe · Koszalin i Szczytno
            </option>
          </select>
        </label>
        <label>
          SOP · ukończone studia przed służbą
          <select
            value={c.degree}
            onChange={(e) => patch({ degree: Number(e.target.value) })}
          >
            {[0, 3, 4, 5].map((n) => (
              <option value={n} key={n}>
                {n
                  ? n + ' lat zaliczonych do wysługi'
                  : 'Bez dodatkowej wysługi'}
              </option>
            ))}
          </select>
        </label>
        <label className="pay-check">
          <input
            type="checkbox"
            checked={c.housing}
            onChange={(e) => patch({ housing: e.target.checked })}
          />
          Mieszkaniowe po szkoleniu lub studiach
        </label>
        <label className="pay-check">
          <input
            type="checkbox"
            checked={c.promotions}
            onChange={(e) => patch({ promotions: e.target.checked })}
          />
          Przykładowe awanse po kursie
        </label>
        {c.promotions && (
          <>
            {numberSelect('Przesunięcie awansów w latach', 'delay', 0, 10)}
            <small>
              Zmiany po {5 + c.delay}, {10 + c.delay} i {15 + c.delay} latach.{' '}
              {c.studies ? 'Przy studiach dotyczy tylko SOP.' : ''} Terminy są
              hipotetyczne.
            </small>
          </>
        )}
      </section>
      <section className="card p-4 space-y-3">
        <div className="sections">
          {(['monthly', 'annual'] as const).map((m) => (
            <button
              key={m}
              aria-pressed={metric === m}
              onClick={() => setMetric(m)}
            >
              {m === 'monthly' ? 'Netto / miesiąc' : 'Netto / rok'}
            </button>
          ))}
        </div>
        <div className="career-legend">
          {services.map((k) => (
            <span key={k}>
              <i style={{ background: colors[k] }} />
              {names[k]}
            </span>
          ))}
        </div>
        <div style={{ height: 230 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={rows}
              margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
            >
              <CartesianGrid vertical={false} stroke="var(--surface-border)" />
              <XAxis
                dataKey="year"
                ticks={[0, 5, 10, 15, 20, 25, 30, 35]}
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
              />
              <YAxis
                width={47}
                tickFormatter={(v) => v / 1000 + ' tys.'}
                tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
              />
              <Tooltip
                labelFormatter={(v) => 'Staż · ' + v + ' lat'}
                formatter={(v) => pln(Number(v))}
                contentStyle={{
                  background: 'var(--surface-card)',
                  borderRadius: 10,
                  borderColor: 'var(--surface-border)',
                }}
              />
              <ReferenceLine
                x={year}
                stroke="var(--text-secondary)"
                strokeDasharray="4 3"
              />
              {services.map((k) => (
                <Line
                  key={k}
                  name={names[k]}
                  dataKey={k + '.' + metric}
                  stroke={colors[k]}
                  strokeWidth={2.5}
                  dot={false}
                  type="stepAfter"
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="sections">
          {[0, 1, 3, 5, 10, 15, 20, 25, 30, 35].map((n) => (
            <button
              key={n}
              onClick={() => setYear(n)}
              aria-pressed={n === year}
            >
              {n || 'Start'}
            </button>
          ))}
        </div>
        <label>
          Pełne lata służby · {year} &nbsp; / &nbsp; Wiek · {c.age + year}
          <input
            type="range"
            min="0"
            max="35"
            value={year}
            onChange={(e) => setYear(+e.target.value)}
          />
        </label>
        <div className="pay-total">
          <h3>
            {metric === 'monthly' ? 'Miesięcznie na rękę' : 'Rocznie na rękę'}
          </h3>
          <Rows label="Wyniki" read={(k) => row[k][metric]} />
        </div>
        {services.map((k) => (
          <div className="pay-row" key={k}>
            <b>
              {names[k]} · {row[k].title}
            </b>
            <span>
              Gr. {row[k].group} · {row[k].training ? 'nauka' : 'służba'}
            </span>
            <small>
              Mieszkaniowe {pln(row[k].home)}
              {row[k].excess > 0 ? ' · próg 32% przekroczony' : ''}
              {c.promotions
                ? ' · różnica po awansach ' +
                  pln(row[k].monthly - noPromotion[year][k].monthly) +
                  ' / mies.'
                : ''}
            </small>
          </div>
        ))}
        <h3>Suma netto za {year} pełnych lat</h3>
        <Rows label="Suma" read={(k) => total(rows, k, year)} />
        <small>
          Punkt na wykresie pokazuje stawkę po wskazanym stażu. Suma obejmuje
          zakończone lata. Rocznie uwzględniamy także trzynastkę.
        </small>
      </section>
      <details className="card p-4 space-y-3">
        <summary>Emerytura mundurowa</summary>
        {numberSelect('Pełne lata służby przy odejściu', 'retirement', 25, 35)}
        <h3>
          Wiek {c.age + c.retirement} lat ·{' '}
          {pension(rows, 'sg', c.retirement).percent}% podstawy
        </h3>
        <small>Szacowana emerytura brutto miesięcznie</small>
        <Rows
          label="Emerytura"
          read={(k) => pension(rows, k, c.retirement).gross}
        />
        <small>Przybliżona podstawa z ostatnich 10 lat symulacji</small>
        <Rows
          label="Podstawa"
          read={(k) => pension(rows, k, c.retirement).base}
        />
        <small>
          Dla pierwszego przyjęcia od 2013 r. Przy zwolnieniu po 25 latach
          zakładamy 60% i po 3 punkty procentowe za kolejny rok, do 75%.
          Upraszczamy podstawę do średniej stałego uposażenia i 1/12 nagrody
          rocznej. Bez mieszkaniówki, szczególnych podwyższeń ani przeliczeń
          wskaźnikami historycznymi. Wysługa za studia cywilne nie skraca okresu
          służby.
        </small>
        <a
          href="https://eli.gov.pl/eli/DU/2026/505/ogl"
          target="_blank"
          rel="noreferrer"
        >
          Ustawa emerytalna · art. 18a–18g
        </a>
      </details>
      <details className="card p-4 space-y-3">
        <summary>Koszty życia</summary>
        <small>
          Wpisz własne miesięczne wydatki dla wybranej lokalizacji. Te same
          koszty odejmiemy w każdej formacji.
        </small>
        <div className="pay-grid">
          {(Object.keys(costs) as (keyof typeof costs)[]).map((k) => (
            <label key={k}>
              {costs[k]} (zł)
              <input
                type="number"
                min={0}
                max={100000}
                inputMode="decimal"
                placeholder="0"
                value={c[k] || ''}
                onChange={(e) =>
                  patch({ [k]: Math.max(0, Math.min(100000, +e.target.value)) })
                }
              />
            </label>
          ))}
        </div>
        <h3>Po wydatkach · {pln(expenses)} kosztów</h3>
        <Rows label="Po kosztach" read={(k) => row[k].monthly - expenses} />
      </details>
      <details className="card p-4 space-y-3">
        <summary>Awans i bilans studiów</summary>
        <small>
          Porównanie po 10 pełnych latach od przyjęcia. Ścieżka studiów zakłada
          zdanie egzaminów, mianowanie i objęcie stanowiska po 3 latach w SG lub
          4 latach w Policji. Sam dyplom tego nie gwarantuje.
        </small>
        {(['sg', 'pol'] as const).map((k) => {
          const study = total(c.studies ? rows : alternative, k, 10),
            course = total(c.studies ? alternative : rows, k, 10);
          return (
            <div key={k}>
              <h3>{k === 'sg' ? 'SG · Koszalin' : 'Policja · Szczytno'}</h3>
              <div className="pay-row">
                Studia<b>{pln(study)}</b>
              </div>
              <div className="pay-row">
                Kurs<b>{pln(course)}</b>
              </div>
              <div className="pay-status">
                Studia minus kurs · {pln(study - course)}
              </div>
            </div>
          );
        })}
        <h3>Zmiany w wybranym scenariuszu</h3>
        {services.map((k) => (
          <div key={k}>
            <b>{names[k]}</b>
            {rows
              .filter(
                (r, i) =>
                  !i ||
                  r[k].group !== rows[i - 1][k].group ||
                  r[k].title !== rows[i - 1][k].title,
              )
              .map((r) => (
                <div className="pay-row" key={r.year}>
                  <span>
                    {r.year ? 'Staż ' + r.year + ' l.' : 'Start'} · {r[k].title}{' '}
                    · gr. {r[k].group}
                  </span>
                  <b>{pln(r[k].monthly)}</b>
                </div>
              ))}
          </div>
        ))}
      </details>
      <Payments row={row} />
      <details className="card p-4 space-y-3">
        <summary>Założenia i ograniczenia</summary>
        <p>
          Rok 0 to pierwszy pełny rok. Zakładamy rok szkolenia na ścieżce
          kursowej, potem objęcie stanowiska i po 3 latach służbę stałą w SG i
          Policji. Wiek i staż ustalamy na początku każdego roku. Ulga dla
          młodych obowiązuje w modelu do 26. urodzin bez dzielenia roku.
        </p>
        <p>
          Dodatek służbowy SG wynosi w przykładzie 598 zł na starcie, później
          650 zł lub 800 zł po studiach. W Policji przyjmujemy 490 zł po
          szkoleniu, w SOP dodatek specjalny 1%. Poza wysługą i świadczeniem za
          długoletnią służbę pomijamy inne dodatki warunkowe, mundurówkę i
          jednorazowe wypłaty. Miejsce wpływa tylko na mieszkaniówkę.
        </p>
        <p>
          Scenariusz korzysta z tabel płac w zakładkach formacji. Nie zmienia
          indywidualnych profili. Nie modeluje przerw w służbie ani zmian
          przepisów.
        </p>
      </details>
    </div>
  );
}

function Payments({ row }: { row: ReturnType<typeof forecast>[number] }) {
  const [service, setService] = useState<Service>('sg');
  const [bonus, setBonus] = useState(3);
  const [uniform, setUniform] = useState(0);
  const [month, setMonth] = useState(4);
  const data = paymentCalendar(row[service], bonus, uniform, month);
  const crossing = data.find((d) => d.excess > 0);
  const months = [
    'Styczeń',
    'Luty',
    'Marzec',
    'Kwiecień',
    'Maj',
    'Czerwiec',
    'Lipiec',
    'Sierpień',
    'Wrzesień',
    'Październik',
    'Listopad',
    'Grudzień',
  ];
  function select(label: string, value: number, set: (n: number) => void) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => set(+e.target.value)}>
          {months.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <details className="card p-4 space-y-3">
      <summary>Kalendarz wypłat</summary>
      <div className="sections">
        {services.map((k) => (
          <button
            key={k}
            aria-pressed={service === k}
            onClick={() => setService(k)}
          >
            {names[k]}
          </button>
        ))}
      </div>
      <small>
        Przykładowy rok przy stażu {row.year} lat. Zakładamy trzynastkę w
        wysokości z symulacji. W rzeczywistości dotyczy poprzedniego roku.
        Wybierz miesiące wypłat. Mundurówka jest doliczana tylko tutaj.
      </small>
      {select(
        'Trzynastka · ' + pln(row[service].bonus) + ' brutto',
        bonus,
        setBonus,
      )}
      <div className="pay-grid">
        <label>
          Mundurówka netto
          <input
            type="number"
            placeholder="0"
            min="0"
            value={uniform || ''}
            onChange={(e) =>
              setUniform(Math.min(100000, Math.max(0, +e.target.value)))
            }
          />
        </label>
        {select('Miesiąc wypłaty', month, setMonth)}
      </div>
      <div className={crossing ? 'pay-warning' : 'pay-status'}>
        {crossing
          ? months[crossing.month - 1] + ' · 32% PIT od nadwyżki'
          : 'Bez przekroczenia progu 32% PIT'}
      </div>
      <table className="pay-table">
        <thead>
          <tr>
            <th>Miesiąc</th>
            <th>PIT (zł)</th>
            <th>Netto (zł)</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.month}>
              <th>
                {months[d.month - 1]}
                {d.bonus > 0 && <small>Trzynastka</small>}
                {d.clothing > 0 && <small>Mundurówka</small>}
              </th>
              <td>{d.pit}</td>
              <td>{d.net.toFixed(2).replace('.', ',')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <b>Suma netto · {pln(row[service].annual + uniform)}</b>
      <small>
        Szacunek narastający z miesięczną częścią kwoty zmniejszającej podatek.
        Rzeczywiste zaliczki i terminy ustala płatnik.
      </small>
    </details>
  );
}
