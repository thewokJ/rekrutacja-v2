import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Circle,
  Flame,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Skyline } from './Skyline';
import type { NavTab, ThemeMode } from '../types/app';
import {
  cities,
  info,
  jobs,
  law,
  load,
  names,
  offer,
  profile,
  restore,
  sources,
  storageKey,
  today,
  type City,
  type Props,
  type Profile,
} from './model';
import { Fitness, Study } from './Practice';
import { Salary } from './Salary';
import './municipal.css';

const contacts = {
  lomza:
    'Hala Targowa · ul. gen. W. Sikorskiego 176A, 18-400 Łomża · 86 215 67 56 · straz.miejska@um.lomza.pl',
  rybnik: 'ul. Reymonta 54, Rybnik · 32 422 72 54 · sekretariat@sm.rybnik.pl',
  warszawa:
    'Wydział Kadr i Płac · ul. Młynarska 43/45, Warszawa · 22 598 60 11 · rekrutacja@strazmiejska.waw.pl',
};
const links = {
  lomza: 'https://www.lomza.pl/bip/',
  warszawa: sources.warszawa,
  rybnik: 'https://bip.um.rybnik.eu/Default.aspx?Page=5',
};
const documents = (city: City) => [
  'Sprawdź aktualne ogłoszenie i wymagany sposób złożenia oferty',
  'Przygotuj CV z danymi kontaktowymi, wykształceniem i zatrudnieniem',
  'Zgromadź potwierdzenia wykształcenia i stażu',
  'Sprawdź wymagane oświadczenia i klauzule',
  'Przygotuj potwierdzenie uregulowania stosunku do służby wojskowej, jeśli dotyczy',
  ...(city === 'warszawa'
    ? [
        'Sprawdź zakres informacji z KRK i ewentualnych zagranicznych rejestrów',
        'Przed próbami przygotuj oświadczenia o klauzuli informacyjnej i braku przeciwwskazań',
      ]
    : [
        'Potwierdź w jednostce zakres badań oraz sposób weryfikacji niekaralności',
      ]),
  'Zachowaj potwierdzenie złożenia kompletnej oferty',
];
function toggle(values: string[], s: string) {
  return values.includes(s) ? values.filter((v) => v !== s) : [...values, s];
}
function Home({ city, data, patch, go }: { go: (v: NavTab) => void } & Props) {
  const [day, setDay] = useState(today);
  useEffect(() => {
    const id = setInterval(() => setDay(today()), 30000);
    return () => clearInterval(id);
  }, []);
  const tasks: [string, NavTab, string][] = [
    ['Powtórka wiedzy', 'knowledge', data.goal + ' pytań'],
    ['Trening sprawnościowy', 'fitness', 'Technika i pomiar'],
    [
      'Przygotowanie dokumentów',
      'guides',
      data.docs.length + ' / ' + documents(city).length + ' gotowych',
    ],
  ];
  const done = tasks.filter(([, id]) => data.done.includes(day + id)).length;
  const total = data.attempts.reduce((n, a) => n + a.count, 0),
    score = data.attempts.reduce((n, a) => n + a.score, 0);
  return (
    <div className="home space-y-5">
      <div className="intro">
        <h1>Dzisiaj</h1>
        <span>
          <Flame size={18} />
          {names[city]}
        </span>
      </div>
      <section className="hero">
        <Skyline city={city} />
        <div className="goal">
          <small>Straż Miejska · {names[city]}</small>
          <div className="count">
            <strong>{done}/3</strong> zadania na dziś
          </div>
          <p>
            {total
              ? Math.round((score * 100) / total) + '% poprawnych odpowiedzi'
              : 'Zacznij od krótkiego testu'}
          </p>
          <button
            onClick={() =>
              go(
                tasks.find(([, id]) => !data.done.includes(day + id))?.[1] ??
                  'knowledge',
              )
            }
          >
            {done === 3 ? 'Dodatkowa powtórka' : 'Kontynuuj plan'}{' '}
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
      <div className="pairs">
        <section className="card panel">
          <h2>Plan na dziś</h2>
          {tasks.map(([label, id, sub]) => {
            const key = day + id,
              checked = data.done.includes(key);
            return (
              <div className="flex items-center" key={id}>
                <button
                  className="check-day"
                  aria-label={'Zmień status · ' + label}
                  aria-pressed={checked}
                  onClick={() => patch({ done: toggle(data.done, key) })}
                >
                  {checked ? <CheckCircle2 /> : <Circle />}
                </button>
                <button className="task" onClick={() => go(id)}>
                  <span>
                    {label}
                    <small>{sub}</small>
                  </span>
                  <ArrowRight />
                </button>
              </div>
            );
          })}
          <small>
            Odhacz zadania po wykonaniu. Nowy plan pojawia się każdego dnia.
          </small>
        </section>
        <section className="card panel">
          <h2>Twoje przygotowania</h2>
          {(
            [
              ['Testy', data.attempts.length, 'knowledge'],
              ['Pytania do poprawy', data.mistakes.length, 'knowledge'],
              ['Treningi', data.logs.length, 'fitness'],
              ['Porównanie zarobków', '3 miasta', 'salary'],
            ] as const
          ).map(([name, n, id]) => (
            <button key={name} className="task" onClick={() => go(id)}>
              <span>{name}</span>
              <b>{n}</b>
              <ArrowRight />
            </button>
          ))}
        </section>
      </div>
    </div>
  );
}
function Guides({ city, data, patch }: Props) {
  const warsaw = city === 'warszawa';
  return (
    <>
      <h1>Porady i dokumenty</h1>
      <section className="card panel">
        <h2>Straż Miejska · {names[city]}</h2>
        <p>{contacts[city]}</p>
        <a href={sources[city]} target="_blank" rel="noreferrer">
          Oficjalne informacje ↗
        </a>{' '}
        ·{' '}
        <a href={links[city]} target="_blank" rel="noreferrer">
          Sprawdź nabory ↗
        </a>
        <p>
          {warsaw
            ? 'Przykład naboru 979 · aplikant. Termin wpływu ofert 5 stycznia 2027 do 13.00. CV elektronicznie, przez e-Doręczenia lub pocztą. Przy kolejnych naborach sprawdź nowy numer i warunki.'
            : 'Kontakt do jednostki służy do weryfikacji wymagań. Nie potwierdzono aktualnej oferty ani lokalnych progów. Listę przygotowań porównaj z ogłoszeniem przed wysyłką.'}
        </p>
        {warsaw && (
          <>
            <a href={offer} target="_blank" rel="noreferrer">
              Oferta nr 979 ↗
            </a>{' '}
            ·{' '}
            <a href={info} target="_blank" rel="noreferrer">
              Informator 2026 ↗
            </a>
          </>
        )}
      </section>
      <section className="card panel">
        <h2>
          Lista przygotowań · {data.docs.length}/{documents(city).length}
        </h2>
        {documents(city).map((text, i) => (
          <label className="doc" key={text}>
            <input
              type="checkbox"
              checked={data.docs.includes(String(i))}
              onChange={() => patch({ docs: toggle(data.docs, String(i)) })}
            />
            {text}
          </label>
        ))}
      </section>
      <details open className="card panel">
        <summary>Wymagania i etapy</summary>
        <p>
          Ukończone 21 lat, obywatelstwo polskie, pełnia praw publicznych, co
          najmniej średnie lub średnie branżowe wykształcenie, nienaganna
          opinia, sprawność fizyczna i psychiczna oraz uregulowany stosunek do
          służby wojskowej.
        </p>
        <p>
          Sprawdź kryteria niekaralności z art. 24 oraz wymogi ogłoszenia
          dotyczące rejestrów. Kandydat podlega badaniom lekarskim i
          psychologicznym.
        </p>
        <p>
          {warsaw
            ? 'W ofercie 979 po ocenie dokumentów możliwy jest test wiedzy, następnie sprawność, rozmowa i badania. Atutami są m.in. prawo jazdy B, KPP i znajomość Warszawy.'
            : 'Po weryfikacji formalnej przygotuj się na rozmowę i możliwe próby wskazane przez pracodawcę. Kolejność potwierdź u organizatora.'}
        </p>
        <a href={law('2021/1763')} target="_blank" rel="noreferrer">
          Ustawa o strażach gminnych ↗
        </a>
      </details>
      <details className="card panel">
        <summary>Rozmowa kwalifikacyjna</summary>
        <p>
          Dlaczego {names[city]}? Opisz lokalny problem, wskaż kompetencję
          straży i uzasadnij sposób reakcji.
        </p>
        <p>
          {city === 'rybnik'
            ? 'Przećwicz zgłoszenie dotyczące postoju w Śródmieściu.'
            : warsaw
              ? 'Przećwicz rozmowę z kierowcą blokującym chodnik na Woli.'
              : 'Przećwicz zgłoszenie o niszczeniu urządzeń w parku Jana Pawła II.'}{' '}
          Ustal miejsce, oceń zagrożenie, opisz kontakt ze zgłaszającym i sposób
          dokumentowania zdarzenia.
        </p>
        <p>
          Przygotuj przykład rozwiązania konfliktu. Przedstaw sytuację, swoje
          zadanie, działanie i wynik.
        </p>
      </details>
      <details className="card panel">
        <summary>Stanowiska i awanse</summary>
        <p>{jobs.join(' · ')}</p>
        <p>
          Art. 8a wymienia stanowiska. Awans zależy od kwalifikacji, stażu,
          oceny i dostępnego stanowiska. Pierwsza umowa co do zasady trwa do 12
          miesięcy i obejmuje szkolenie zakończone egzaminem.
        </p>
        <a href={law('2024/1638')}>Tabela kwalifikacji ↗</a>
      </details>
    </>
  );
}
function Studies({ city }: { city: City }) {
  const uni = {
    lomza: ['Akademia Łomżyńska', 'https://rekrutacja.al.edu.pl/'],
    warszawa: ['Uniwersytet Warszawski', 'https://irk.uw.edu.pl/'],
    rybnik: [
      'Politechnika Śląska · Rybnik',
      'https://www.polsl.pl/wydarzenia/72924/dni-otwarte-politechniki-slaskiej-w-rybniku/',
    ],
  }[city];
  return (
    <>
      <h1>Studia i rozwój</h1>
      <section className="card panel">
        <h2>{names[city]} · gdzie szukać</h2>
        <a href={uni[1]} target="_blank" rel="noreferrer">
          {uni[0]} ↗
        </a>
        <p>
          Do startu wystarcza ustawowe minimum wykształcenia. Sprawdź bieżący
          nabór i miejsce zajęć na stronie uczelni. Poniżej znajdziesz kierunki
          przydatne w pracy, niezależnie od lokalnej oferty.
        </p>
        {city === 'warszawa' && (
          <p>
            Oferta 979 wymienia wybrane studia jako atut oraz możliwość
            ubiegania się o dofinansowanie nauki.
          </p>
        )}
      </section>
      {Object.entries({
        'Administracja i prawo':
          'Ćwicz czytanie uchwał, sporządzanie notatek i analizę przepisów o wykroczeniach.',
        'Bezpieczeństwo wewnętrzne':
          'Przećwicz koordynację działań podczas wydarzeń miejskich i współpracę służb.',
        'Psychologia i resocjalizacja':
          'Rozwijaj komunikację w stresie i umiejętność łagodzenia konfliktów.',
        'Ratownictwo medyczne':
          'Poznaj ocenę stanu poszkodowanego. Krótszą ścieżką rozwoju jest kurs KPP.',
        'Ochrona środowiska':
          'Poznaj zasady gospodarki odpadami i lokalne regulacje antysmogowe.',
      }).map(([k, t]) => (
        <section className="card panel" key={k}>
          <h2>{k}</h2>
          {t}
        </section>
      ))}
    </>
  );
}
export default function Municipal({
  theme,
  toggle: changeTheme,
}: {
  theme: ThemeMode;
  toggle: () => void;
}) {
  const [state, set] = useState(load),
    [tab, go] = useState<NavTab>('dashboard'),
    [message, notify] = useState('');
  const { city, profiles } = state,
    data = profiles[city];
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      notify('Nie udało się zapisać danych lokalnie. Wyeksportuj kopię.');
    }
  }, [state]);
  useEffect(() => {
    const prev = document.title;
    document.title = 'Straż Miejska · ' + names[city];
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, [city]);
  const patch = (p: Partial<Profile>) =>
    set((old) => ({
      ...old,
      profiles: { ...old.profiles, [city]: { ...old.profiles[city], ...p } },
    }));
  const props = { data, city, patch };
  return (
    <Layout
      cityPicker={
        <label>
          <select
            aria-label="Miasto"
            value={city}
            onChange={(e) => {
              set({ ...state, city: e.target.value as City });
              notify('');
            }}
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {names[c]}
              </option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
      }
      activeTab={tab}
      onTabChange={go}
      theme={theme}
      onToggleTheme={changeTheme}
    >
      <div className="municipal space-y-4" key={city}>
        {message && (
          <p className="card panel" role="status">
            {message}
          </p>
        )}
        {tab === 'dashboard' && <Home {...props} go={go} />}
        {tab === 'knowledge' && <Study {...props} />}
        {tab === 'fitness' && <Fitness {...props} />}
        {tab === 'guides' && <Guides {...props} />}
        {tab === 'studies' && <Studies city={city} />}
        {tab === 'salary' && <Salary {...props} profiles={profiles} />}
        {tab === 'settings' && (
          <>
            <h1>Ustawienia</h1>
            <section className="card panel">
              <h2>{names[city]} · profil lokalny</h2>
              <p>
                Każde miasto ma osobny postęp, pytania i ustawienia płac. Motyw
                jest wspólny dla całej aplikacji.
              </p>
              <button className="minor" onClick={changeTheme}>
                Włącz tryb {theme === 'dark' ? 'jasny' : 'ciemny'}
              </button>
              <label>
                Dzienny cel pytań
                <select
                  value={data.goal}
                  onChange={(e) => patch({ goal: +e.target.value })}
                >
                  {[5, 10, 20, 30, 50].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <button
                className="go"
                onClick={() => {
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(
                    new Blob([JSON.stringify(state)], {
                      type: 'application/json',
                    }),
                  );
                  a.download = 'straz-miejska-' + today() + '.json';
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                }}
              >
                Eksportuj trzy profile
              </button>
              <label>
                Wczytaj kopię Straży Miejskiej
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      const next = restore(await file.text());
                      if (
                        confirm(
                          'Zastąpić trzy profile miejskie danymi z pliku?',
                        )
                      ) {
                        set(next);
                        notify('Wczytano kopię.');
                      }
                    } catch {
                      notify('Nieprawidłowa kopia. Zachowano obecne dane.');
                    }
                  }}
                />
              </label>
              <button
                className="minor"
                onClick={() => {
                  if (
                    confirm(
                      'Usunąć postępy i ustawienia profilu ' +
                        names[city] +
                        '?',
                    )
                  ) {
                    patch(profile(city));
                    notify('Wyczyszczono profil ' + names[city]);
                  }
                }}
              >
                Resetuj tylko profil · {names[city]}
              </button>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
