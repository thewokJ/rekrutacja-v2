export interface StageGuide {
  step: number;
  title: string;
  durationHint: string;
  summary: string;
  tips: string[];
}

export const SG_STAGES: StageGuide[] = [
  {
    step: 1,
    title: 'Złożenie dokumentów i weryfikacja formalna',
    durationHint: '1–2 dni przygotowań + termin wizyty',
    summary:
      'Rejestracja w module „Nabór do służby w SG”, umówienie wizyty (NwOSG: 22 513 22 22) i osobiste złożenie kompletu dokumentów.',
    tips: [
      'Przygotuj teczkę z osobnymi koszulkami na oryginały (do wglądu) i kserokopie (do złożenia).',
      'Sprawdź literówki, daty i spójność z kwestionariuszem — poprawki spowalniają procedurę.',
      'Ze względu na limit 500 etatów w 2027 r. zadzwoń do NwOSG jak najszybciej i spytaj o realną turę (marzec vs czerwiec).',
    ],
  },
  {
    step: 2,
    title: 'Test wiedzy',
    durationHint: '15 minut (10 pytań zamkniętych)',
    summary:
      'Pytania jednokrotnego wyboru z: prawa konstytucyjnego i administracyjnego, funkcjonowania SG oraz aktualnej sytuacji polityczno-gospodarczo-społecznej. Próg zaliczenia: 6/10 pkt.',
    tips: [
      'Nie ma punktów ujemnych — zawsze zaznacz najlepszą odpowiedź.',
      'Powtórz dokładnie zadania SG, stopnie służbowe, organy państwa (Sejm, Senat, Prezydent, Rada Ministrów) oraz bieżące wiadomości z Polski i świata.',
      'Czytaj pytanie do końca — często pułapka kryje się w słowach „nie należy”, „wyłącznie”, „co najmniej”.',
    ],
  },
  {
    step: 3,
    title: 'Rozmowa kwalifikacyjna',
    durationHint: '20–40 minut',
    summary:
      'Komisja ocenia motywację, autoprezentację, kulturę wypowiedzi, opanowanie w stresie oraz znajomość języka obcego (jeśli deklarowana).',
    tips: [
      'Ubierz się schludnie i oficjalnie (koszula, marynarka lub stonowany zestaw smart casual).',
      'Przygotuj konkretne, autentyczne odpowiedzi: dlaczego SG, dlaczego właśnie ten oddział (np. lotnisko Okęcie/Modlin w NwOSG).',
      'Bądź szczery i spójny z tym, co wpisałeś w kwestionariuszu osobowym.',
    ],
  },
  {
    step: 4,
    title: 'Test sprawności fizycznej (6 prób)',
    durationHint: '1 dzień (ok. 1,5–2 h)',
    summary:
      'Pompki, koperta, skok w dal, skrętoskłony (60 s), skłon w przód (3 s), bieg 1000 m (M). Oceny 3/4/5 (poniżej normy = 0). Suma min. 15 pkt przeliczana na 1–6 pkt rekrutacyjnych.',
    tips: [
      'Zaświadczenie lekarskie wyrób odpowiednio wcześnie, ale nie wcześniej niż 30 dni przed testem!',
      'Weź czyste buty halowe z dobrą przyczepnością (koperta!) i osobne wygodne do biegania.',
      'Słabszą próbę można nadrobić lepszą — celuj w bezpieczne 22–26 pkt sumy (4–5 pkt rekrutacyjnych).',
    ],
  },
  {
    step: 5,
    title: 'Badanie psychologiczne',
    durationHint: 'Pół dnia',
    summary:
      'Testy sprawności intelektualnej, osobowościowe oraz rozmowa z psychologiem oceniająca odporność na stres, stabilność emocjonalną i predyspozycje do pracy z bronią.',
    tips: [
      'Wyśpij się porządnie, zjedz lekkie śniadanie, nie pij nadmiaru kawy/energetyków.',
      'Nie próbuj „oszukiwać” skal osobowościowych — testy mają wbudowane skale kłamstwa/spójności.',
      'Czytaj instrukcje uważnie i pracuj spokojnym, równym tempem.',
    ],
  },
  {
    step: 6,
    title: 'Badanie psychofizjologiczne (wariograf)',
    durationHint: '2–3 godziny',
    summary:
      'Sprawdzenie szczerości w obszarach kluczowych dla bezpieczeństwa służby (m.in. przestępczość, substancje psychoaktywne, kontakty, tajemnica).',
    tips: [
      'To nie jest „magiczna maszyna do czytania w myślach” — bada reakcje organizmu na pytania wcześniej omówione z ekspertem.',
      'Nie stosuj żadnych „sztuczek” z internetu — są natychmiast wykrywane i dyskwalifikują.',
      'Wyśpij się, unikaj alkoholu przed badaniem i odpowiadaj w pełni szczerze.',
    ],
  },
  {
    step: 7,
    title: 'Postępowanie sprawdzające i komisja lekarska MSWiA',
    durationHint: 'Kilka tygodni – kilka miesięcy',
    summary:
      'Weryfikacja rękojmi zachowania tajemnicy (ankieta bezpieczeństwa / ewidencje) oraz orzeczenie zdolności fizycznej i psychicznej przez komisję lekarską MSWiA.',
    tips: [
      'Nie zwlekaj ze specjalistycznymi badaniami, jeśli komisja o nie poprosi.',
      'Upewnij się, że nie masz zaległych mandatów lub niejasności w historii zatrudnienia/miejsc zamieszkania.',
    ],
  },
];

export const POLICJA_STAGES: StageGuide[] = [
  {
    step: 1,
    title: 'Złożenie dokumentów w KSP (lub przez ePUAP)',
    durationHint: 'Nabór ciągły',
    summary:
      'Podanie do Komendanta KSP, kwestionariusz A i B, świadectwa, ankieta bezpieczeństwa. Osobiście w Atrium Centrum (Al. Jana Pawła II 27) lub elektronicznie.',
    tips: [
      'ePUAP przyspiesza sam start, ale oryginały i tak warto mieć gotowe w teczce.',
      'Złóż komplet jak najwcześniej, aby celować w przyjęcie 15 czerwca 2027 r.',
    ],
  },
  {
    step: 2,
    title: 'Test wiedzy (40 pytań / 40 min)',
    durationHint: '40 minut',
    summary:
      'Pytania jednokrotnego wyboru (0–40 pkt). Brak progu odrzucającego — wynik wchodzi do rankingu! Oficjalną bazę pytań publikuje Akademia Policji w Szczytnie.',
    tips: [
      'Ucz się ustawy o Policji, KK/KPK/KW, Prawa o ruchu drogowym oraz Konstytucji RP.',
      'Powtarzaj test w aplikacji — celuj w 32+ / 40 pkt.',
    ],
  },
  {
    step: 3,
    title: 'Test sprawności fizycznej (4 próby, Dz.U. 2025 poz. 248)',
    durationHint: '1 dzień (min. 10 min przerwy między próbami)',
    summary:
      'Identyczny dla M i K: piłka lekarska 3 kg (min. 4,5 m), brzuszki 30 s (min. 14), koperta 3 okr. (max. 33 s), wahadłowy 90 s (min. 19 odc.). Wymóg: min. 32/60 pkt i każda próba zaliczona.',
    tips: [
      'UWAGA: oblanie choćby jednej próby (0 pkt) kończy test z wynikiem negatywnym (poprawka po 14 dniach).',
      'Nie ryzykuj błędu technicznego (przekroczenie linii, przewrócenie stojaka) — to kosztuje więcej niż 0,5 s.',
    ],
  },
  {
    step: 4,
    title: 'Badanie psychologiczne (MultiSelect)',
    durationHint: 'Ok. 3–5 godzin',
    summary:
      'Ocena zdolności poznawczych, cech osobowości, odporności na stres, komunikacji i predyspozycji do pracy zespołowej.',
    tips: [
      'Przyjdź wypoczęty; nie zmieniaj odpowiedzi na „idealne” — kluczowa jest spójność i autentyczność.',
    ],
  },
  {
    step: 5,
    title: 'Rozmowa kwalifikacyjna',
    durationHint: '20–30 minut',
    summary:
      'Sprawdzenie motywacji do służby w Policji (w tym KSP), znajomości charakteru pracy, komunikatywności i umiejętności radzenia sobie w trudnych sytuacjach.',
    tips: [
      'Pokaż, że rozumiesz specyfikę służby w Warszawie (zmianowość, praca z ludźmi, interwencje, stres).',
    ],
  },
  {
    step: 6,
    title: 'Komisja lekarska i postępowanie sprawdzające',
    durationHint: 'Kilka tygodni – kilka miesięcy',
    summary:
      'Badania lekarskie MSWiA potwierdzające zdolność do służby oraz sprawdzenie w rejestrach i poświadczenie bezpieczeństwa.',
    tips: [
      'Miej na uwadze terminy wcieleń KSP w 2027 r.: 15 czerwca, 29 września, 30 grudnia.',
    ],
  },
];

export interface InterviewQuestion {
  id: string;
  formation: 'sg' | 'policja' | 'both';
  question: string;
  hint: string;
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'int-1',
    formation: 'both',
    question: 'Dlaczego chcesz wstąpić do służby mundurowej i dlaczego właśnie teraz (w wieku 22 lat)?',
    hint: 'Połącz stabilność i rozwój z konkretną motywacją społeczną/bezpieczeństwa. Unikaj odpowiedzi „bo szukam pewnej wypłaty”.',
  },
  {
    id: 'int-2',
    formation: 'sg',
    question: 'Dlaczego wybrałeś Straż Graniczną i akurat Nadwiślański / Morski / Podlaski Oddział?',
    hint: 'NwOSG: lotniska Okęcie/Modlin, cudzoziemcy, dynamika stolicy. MOSG: granica morska i porty. POSG: ochrona zewnętrznej granicy UE.',
  },
  {
    id: 'int-3',
    formation: 'sg',
    question: 'Jakie są główne zadania Straży Granicznej?',
    hint: 'Ochrona granicy państwowej, kontrola ruchu granicznego, zapobieganie nielegalnej migracji, zwalczanie przestępczości granicznej, nadzór nad pobytem cudzoziemców.',
  },
  {
    id: 'int-4',
    formation: 'policja',
    question: 'Dlaczego Policja i służba w Komendzie Stołecznej Policji (Warszawa)?',
    hint: 'Wspomnij o dynamice dużej aglomeracji, możliwościach rozwoju w różnych pionach (prewencja, kryminalny, drogówka) i gotowości do służby zmianowej.',
  },
  {
    id: 'int-5',
    formation: 'both',
    question: 'Jak radzisz sobie ze stresem i konfliktami? Podaj przykład z życia.',
    hint: 'Użyj schematu STAR: Sytuacja → Zadanie → Działanie (spokój, opanowanie, deeskalacja) → Rezultat.',
  },
  {
    id: 'int-6',
    formation: 'both',
    question: 'Czy jesteś gotowy na służbę zmianową, w nocy, w święta oraz ewentualne delegacje?',
    hint: 'Pokaż realizm — wiesz, z czym wiąże się służba (np. 12-godzinne zmiany, szkolenie podstawowe poza domem w Kętrzynie/Koszalinie/Lubaniu lub Legionowie).',
  },
  {
    id: 'int-7',
    formation: 'both',
    question: 'Jakie są Twoje mocne i słabsze strony?',
    hint: 'Wymień 2–3 konkretne mocne strony poparte przykładem oraz 1 autentyczną słabszą, nad którą aktywnie pracujesz.',
  },
  {
    id: 'int-8',
    formation: 'sg',
    question: 'Co wiesz o szkoleniu podstawowym i podoficerskim w Straży Granicznej?',
    hint: 'Odbywa się w ośrodkach szkolenia SG (COSSG Koszalin, CSSG Kętrzyn, OSSG Lubań) w trybie skoszarowanym.',
  },
  {
    id: 'int-9',
    formation: 'policja',
    question: 'Co zrobisz, jeśli przełożony wyda Ci polecenie budzące Twoje wątpliwości?',
    hint: 'W służbie obowiązuje dyscyplina i hierarchia — polecenie zgodne z prawem wykonujesz, a jeśli w sposób oczywisty łamie prawo lub stanowi przestępstwo, zgłaszasz zastrzeżenia / odmawiasz zgodnie z ustawą o Policji.',
  },
  {
    id: 'int-10',
    formation: 'both',
    question: 'Jakie uprawnienia lub hobby mogą się przydać w służbie?',
    hint: 'Sport, języki obce, prawo jazdy, opanowanie komputera/technologii, odporność psychiczna, praca zespołowa.',
  },
];

export const SG_VS_POLICJA_COMPARISON = [
  {
    aspect: 'Limit i skala przyjęć 2027',
    sg: 'Bardzo ograniczony: 500 miejsc w kraju (NwOSG: do 70, POSG: do 77 z kontraktową).',
    policja: 'Dużo większa skala: min. 2 800 miejsc w kraju (nabór ciągły do KSP).',
  },
  {
    aspect: 'Terminy przyjęć 2027',
    sg: '8 marca 2027 (do 225) · 28 czerwca 2027 (do 225).',
    policja: '15 czerwca 2027 · 29 września 2027 · 30 grudnia 2027.',
  },
  {
    aspect: 'Test wiedzy',
    sg: '10 pytań zamkniętych / 15 min. Próg zaliczenia: min. 6/10 pkt.',
    policja: '40 pytań zamkniętych / 40 min. Brak progu odrzucającego (liczy się do rankingu).',
  },
  {
    aspect: 'Test sprawności fizycznej',
    sg: '6 prób (pompki, koperta, skok w dal, skrętoskłony 60 s, skłon 3 s, 1000 m M). Normy zależne od płci i wieku. Suma min. 15/30 pkt → 1–6 pkt rekrut.',
    policja: '4 próby (piłka lekarska 3 kg, brzuszki 30 s, koperta 3 okr., wahadłowy 90 s). Jednakowy dla M i K. Min. 32/60 pkt i każda próba ≥ min.',
  },
  {
    aspect: 'Wariograf (psychofizjologiczne)',
    sg: 'Tak — standardowy etap rekrutacji.',
    policja: 'Nie jest standardowym etapem dla każdego kandydata do prewencji.',
  },
  {
    aspect: 'Wymagania dot. obywatelstwa',
    sg: 'Wyłącznie obywatelstwo polskie (podwójne wyklucza).',
    policja: 'Obywatelstwo polskie.',
  },
  {
    aspect: 'Wybrane jednostki',
    sg: 'NwOSG (Warszawa/Okęcie/Modlin), MOSG (Gdańsk), POSG (Białystok).',
    policja: 'KSP — Warszawa i powiaty ościenne (Atrium Centrum).',
  },
  {
    aspect: 'Czas trwania procesu',
    sg: 'Zwykle 2–6+ miesięcy (dłuższa weryfikacja, limit miejsc).',
    policja: 'Zwykle 2–4 miesiące (sprawniejsze terminy ze względu na dużą pulę).',
  },
];

export interface TrainingPlanWeek {
  phase: string;
  focus: string;
  sessions: string[];
}

export const TRAINING_PLAN_SPRINT: TrainingPlanWeek[] = [
  {
    phase: 'Tydzień 1–2 (1–14 sty) — Test bazowy i technika',
    focus: 'Zmierz obecne wyniki ze wszystkich 6 prób SG i 4 prób Policji.',
    sessions: [
      'Pn: Test bazowy (pompki, brzuszki/skrętoskłony, skok w dal, skłon 3 s).',
      'Śr: Technika „koperty” (krótkie nawroty) + rzut piłką lekarską 3 kg.',
      'Pt: Spokojny bieg 1000 m na pomiar + interwały 4×200 m.',
      'Sb: Rozciąganie tyłu uda i bioder pod skłon w przód (15 min codziennie!).',
    ],
  },
  {
    phase: 'Tydzień 3–6 (15 sty – 11 lut) — Budowa siły i szybkości',
    focus: 'Podniesienie najsłabszych prób o minimum +1 ocenę SG.',
    sessions: [
      'Pn: Pompki (piramida lub 5 serii po 70% maksa) + core/skrętoskłony 3×45 s.',
      'Śr: Moc eksplozywna nóg (wieloskoki, skoki w dal z miejsca 6–8 prób) + piłka 3 kg.',
      'Pt: Bieg wahadłowy 10 m (3×90 s z przerwą 3 min) + interwały 3×400 m w tempie 1000 m.',
      'Nd: Lekki bieg tlenowy 20–30 min + mobilność i skłon w przód (3 s trzymania).',
    ],
  },
  {
    phase: 'Tydzień 7–8 (12–25 lut) — Symulacja egzaminu',
    focus: 'Pełne próby generalne w warunkach zbliżonych do TSF.',
    sessions: [
      'Pn: Pełna symulacja SG (dokładnie w kolejności 1→6, bez długich przerw).',
      'Śr: Pełna symulacja Policji (10 min przerwy między 4 próbami).',
      'Pt: Korekta błędów technicznych i lekki trening podtrzymujący.',
    ],
  },
  {
    phase: 'Tydzień 9 (26 lut – 8 mar) — Tapering / świeżość',
    focus: 'Regeneracja układu nerwowego przed terminem docelowym.',
    sessions: [
      'Zmniejsz objętość o 40–50%, zostań przy krótkiej rozgrzewce, technice i rozciąganiu.',
      'Ostatnie 2 dni przed testem: sen 8 h, lekkostrawne jedzenie, nawodnienie.',
    ],
  },
];

export const TRAINING_PLAN_BASE: TrainingPlanWeek[] = [
  {
    phase: 'Miesiąc 1–2 (sty–lut) — Fundament tlenowy i technika',
    focus: 'Regularność 3–4 razy/tyg., zero kontuzji, idealna technika pompek i brzuszków.',
    sessions: [
      'Biegi spokojne 2×/tyg. (25–35 min) + 1 sesja szybsza.',
      'Siła ogólna 2×/tyg.: pompki, drążek, przysiady, brzuch.',
      'Codziennie 10 min rozciągania dwugłowego uda i łydek (skłon w przód na 5 pkt!).',
    ],
  },
  {
    phase: 'Miesiąc 3–4 (mar–kwi) — Specyfika pod SG i KSP',
    focus: 'Praca pod tempo 4:10 na 1000 m, koperta oraz dynamiczny skok w dal.',
    sessions: [
      'Interwały biegowe: 5×400 m (tempo docelowe) / 4×250 m.',
      'Szybkość zmian kierunku: koperta z pomiarem czasu + odcinki 10 m.',
      'Siła eksplozywna: skok w dal z miejsca, rzuty piłką lekarską 3 kg.',
    ],
  },
  {
    phase: 'Miesiąc 5 (maj) — Szczyt formy i testy kontrolne',
    focus: 'Co 2 tygodnie pełna symulacja SG i Policji, celowanie w 28–30/30 SG i 50+/60 KSP.',
    sessions: [
      'Symulacja TSF w hali w docelowym obuwiu sportowym.',
      'Doszlifowanie najsłabszych prób (np. skłon lub czas na 1000 m).',
    ],
  },
  {
    phase: 'Miesiąc 6 (cze do 15/28 cze) — Świeżość startowa',
    focus: 'Utrzymanie formy bez przeciążeń na KSP (15.06) i SG Plan B (28.06).',
    sessions: [
      '2–3 lekkie jednostki tygodniowo + sen, nawodnienie, regeneracja.',
    ],
  },
];
