import { useState } from 'react';
import { SG_UNITS, KSP_UNIT_INFO } from '../data/units';
import {
  todayIsoDate,
  addDaysIso,
  formatShortDatePl,
} from '../lib/scheduleGenerator';
import { downloadIcsFile } from '../lib/icsExport';
import type { CalendarEvent } from '../types/app';
import '../views/salary.css';

const units = [
  SG_UNITS.nwosg,
  SG_UNITS.mosg,
  SG_UNITS.posg,
  KSP_UNIT_INFO,
  {
    code: 'SOP',
    name: 'Służba Ochrony Państwa',
    address: 'ul. Podchorążych 38, 00-463 Warszawa',
    website: 'https://www.sop.gov.pl/pl/dolacz-do-sop/funkcjonariusz-sop',
  },
];
const cities = [
  [21.01, 52.23],
  [18.65, 54.35],
  [23.16, 53.13],
  [21.01, 52.23],
  [21.01, 52.23],
];
const tracks = [
  [
    'SG',
    '2026/367',
    '26 dni roboczych',
    'Kontrola graniczna na lotniskach i przejściach, patrole, zadania morskie, sprawy cudzoziemców, przewodnictwo psów. Przydatne są języki i doświadczenie w kontakcie z podróżnymi.',
    'WSSG w Koszalinie, szkolenia podoficerskie i chorążych.',
  ],
  [
    'Policja',
    '2026/1781',
    '26 dni roboczych',
    'Prewencja, ruch drogowy, pion kryminalny, technika kryminalistyczna i logistyka. Do pracy w ruchu drogowym przydadzą się dodatkowe kategorie prawa jazdy.',
    'Szkolenia zawodowe i studia w Akademii Policji w Szczytnie.',
  ],
  [
    'SOP',
    '2025/34',
    '26 dni, po 15/20/25 latach odpowiednio 30/33/36 dni roboczych',
    'Ochrona osób i obiektów, transport, łączność i zabezpieczenia techniczne. Przydatne są kwalifikacje ratownicze, językowe i techniczne.',
    'Szkolenie przygotowawcze i kursy specjalistyczne zależne od przydziału.',
  ],
];
export function ServiceGuide() {
  const [index, select] = useState(0),
    [map, load] = useState(false);
  const [date, setDate] = useState(todayIsoDate()),
    [hour, setHour] = useState(7);
  const [x, y] = cities[index];
  const unit = units[index];
  const shifts: CalendarEvent[] = date
    ? Array.from({ length: 28 }, (_, i) => i)
        .filter((i) => i % 4 < 2)
        .map((i) => ({
          id: 'shift-' + date + '-' + i,
          title: i % 4 ? 'Zmiana nocna' : 'Zmiana dzienna',
          formation: 'both',
          category: 'formalnosci',
          date: addDaysIso(date, i),
          time: String(hour + (i % 4) * 12).padStart(2, '0') + ':00',
          durationMin: 720,
          done: false,
        }))
    : [];
  return (
    <div className="pay career space-y-4">
      <section className="card p-4 space-y-3">
        <h3>Mapa jednostek rekrutacyjnych</h3>
        <div className="sections">
          {units.map((u, i) => (
            <button
              key={u.code}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              {u.code}
            </button>
          ))}
        </div>
        <b>{unit.name}</b>
        <p>{unit.address}</p>
        {map ? (
          <iframe
            loading="lazy"
            title={'Okolica miasta · ' + unit.code}
            className="w-full rounded-xl"
            height="260"
            src={
              'https://www.openstreetmap.org/export/embed.html?bbox=' +
              [x - 0.22, y - 0.13, x + 0.22, y + 0.13].join('%2C') +
              '&layer=mapnik'
            }
          />
        ) : (
          <button className="pay-btn" onClick={() => load(true)}>
            Wczytaj mapę miasta · OpenStreetMap
          </button>
        )}
        <small>
          Podgląd obejmuje miasto. Aby znaleźć punkt naboru, wyszukaj adres.
        </small>
        <div className="flex flex-wrap gap-3">
          <a
            href={
              'https://www.google.com/maps/search/?api=1&query=' +
              encodeURIComponent(unit.address)
            }
            target="_blank"
            rel="noreferrer"
          >
            Pokaż adres na mapie
          </a>
          <a href={unit.website} target="_blank" rel="noreferrer">
            Strona jednostki
          </a>
        </div>
      </section>
      <section className="card p-4 space-y-3">
        <h3>Zmiany, urlopy i specjalizacje</h3>
        <p>
          W trzech formacjach podstawowa norma to 40 godzin tygodniowo w
          półrocznym okresie rozliczeniowym. W biurze spotkasz rozkład
          podstawowy, a przy obsadzie całodobowej także służbę zmianową.
          Konkretny grafik ustala jednostka.
        </p>
        <p>
          Nadgodziny zwykle rozlicza się czasem wolnym 1 do 1 lub rekompensatą
          po zakończeniu okresu. Wniosek o wolne zamiast wypłaty złóż w ciągu 10
          dni po jego zakończeniu. Są wyjątki, m.in. dla części stanowisk
          kierowniczych.
        </p>
        {tracks.map(([name, law, leave, options, path]) => (
          <details key={name}>
            <summary>{name} · urlop i rozwój</summary>
            <p>Urlop wypoczynkowy w pełnym roku · {leave}.</p>
            <p>{options}</p>
            <p>{path}</p>
            <a href={'https://eli.gov.pl/eli/DU/' + law + '/ogl'}>
              Ustawa · Dz.U. {law}
            </a>
          </details>
        ))}
      </section>
      <details className="card p-4 space-y-3">
        <summary>Komisja lekarska</summary>
        <p>
          Sprawdź na skierowaniu termin, adres, listę badań i zasady
          przygotowania. Zabierz dokument tożsamości, skierowanie, dokumentację
          leczenia, listę leków i używane okulary lub soczewki.
        </p>
        <p>
          Zakres zależy od komisji i stanowiska. Może obejmować badania krwi,
          moczu, wzroku, słuchu, EKG oraz konsultacje specjalistyczne. Potwierdź
          w placówce, czy wymagane jest przyjście na czczo. Nie odstawiaj
          samodzielnie leków.
        </p>
        <p>
          Komisja wydaje orzeczenie o zdolności do służby. Sprawdź pouczenie o
          ewentualnym odwołaniu. Zaświadczenie dopuszczające do prób sportowych
          to osobny dokument.
        </p>
      </details>
      <section className="card p-4 space-y-3">
        <h3>Grafik 12/24/12/48</h3>
        <small>
          12 godzin w dzień, 24 wolne, 12 godzin w nocy, 48 wolnych. Przykład na
          28 dni, bez korekt grafiku i zmian czasu.
        </small>
        <label>
          Pierwsza dniówka
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Początek zmian
          <select value={hour} onChange={(e) => setHour(+e.target.value)}>
            {[6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}:00 i {n + 12}:00
              </option>
            ))}
          </select>
        </label>
        {shifts.map((s) => (
          <div className="pay-row" key={s.id}>
            <b>{formatShortDatePl(s.date)}</b>
            {s.title} · {s.time}
          </div>
        ))}
        <button
          className="pay-btn"
          disabled={!date}
          onClick={() => downloadIcsFile(shifts, 'grafik.ics')}
        >
          Pobierz grafik .ics
        </button>
      </section>
    </div>
  );
}
