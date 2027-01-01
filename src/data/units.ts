import type { SgUnitId } from '../types/app';

export interface SgUnitInfo {
  id: SgUnitId;
  code: string;
  name: string;
  priorityLabel: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  region: string;
  limit2027Note: string;
  submissionNote: string;
  extraLinks?: { label: string; url: string }[];
  salaryNote?: string;
  trialTsfPhone?: string;
  upcomingExamNote?: string;
  submissionLocations?: string[];
}

export const SG_UNITS: Record<SgUnitId, SgUnitInfo> = {
  nwosg: {
    id: 'nwosg',
    code: 'NwOSG',
    name: 'Nadwiślański Oddział Straży Granicznej',
    priorityLabel: 'Priorytet 1',
    address: 'ul. Komitetu Obrony Robotników 23, 02-148 Warszawa',
    phone: '22 513 22 22 (info pn.–pt. 7:30–15:30)',
    email: 'nabor.nwosg@strazgraniczna.pl',
    website:
      'https://nadwislanski.strazgraniczna.pl/wis/nabor-do-sluzby-oferty/nabor-do-sluzby/15726,Nabor-do-sluzby.html',
    region: 'mazowieckie, łódzkie, kujawsko-pomorskie (m.in. lotniska Okęcie, Modlin)',
    limit2027Note:
      'Status ciągły/otwarty. Limit 2027: do 70 osób (służba przygotowawcza/stała: do 65 — marzec do 35, czerwiec do 30; kontraktowa: do 5). Uwaga: 18.12.2026 opublikowano listę 41 zakwalifikowanych kandydatów (26–40 pkt) — marzec może być już bardzo ciasny!',
    submissionNote:
      'Zaloguj się w module „Nabór do służby w SG”, następnie umów termin telefonicznie/mailowo. Dokumenty składasz wyłącznie osobiście: kwestionariusz wypełniony czytelnie pismem drukowanym (pełnym zdaniem na każde pytanie!), kopie A4 w oryginalnym wymiarze + oryginały do wglądu.',
    upcomingExamNote:
      'Styczniowe terminy NwOSG (komunikat z 18.12.2026): rozmowy kwalifikacyjne 14, 19, 21, 26, 28 sty 2027; test sprawności fizycznej 11, 14, 21 sty 2027.',
    submissionLocations: [
      'Warszawa (Komenda NwOSG), ul. KOR 23 · tel. 22 513 22 22 · pn.–czw. 8:00–13:00',
      'PSG Warszawa-Modlin, ul. gen. W. Thommee 1A · tel. 22 775 07 82 · wt. 10:00–14:00',
      'PSG Łódź, ul. gen. S. Maczka 35 · tel. 42 689 38 51 · śr. 10:00–14:00',
      'PSG Bydgoszcz (Białe Błota), ul. Paderewskiego 1 · tel. 52 365 40 32 / 797 338 045 · pn. 13:30–15:30',
      'PSG Radom, ul. prof. T. Sołtyka 3 · tel. 48 332 34 01 / 12 / 23 · pn.–pt. 7:30–15:30',
    ],
    extraLinks: [
      {
        label: 'Aplikacja „Nabór SG” (NwOSG)',
        url: 'https://strazgraniczna.pl/pra/work/r28,Nadwislanski-Oddzial-Strazy-Granicznej.html',
      },
      {
        label: 'Wymagane dokumenty (NwOSG)',
        url: 'https://nadwislanski.strazgraniczna.pl/wis/nabor-do-sluzby-oferty/nabor-do-sluzby/wymagane-dokumenty',
      },
      {
        label: 'Pliki do pobrania (NwOSG)',
        url: 'https://nadwislanski.strazgraniczna.pl/wis/nabor-do-sluzby-oferty/nabor-do-sluzby/pliki-do-pobrania',
      },
      {
        label: 'Przebieg postępowania (NwOSG)',
        url: 'https://nadwislanski.strazgraniczna.pl/wis/nabor-do-sluzby-oferty/nabor-do-sluzby/przebieg-postepowania',
      },
      {
        label: 'Warunki służby i zarobki',
        url: 'https://nadwislanski.strazgraniczna.pl/wis/nabor-do-sluzby-oferty/nabor-do-sluzby/informacje-o-warunkach-sluzby',
      },
      { label: 'Portal rekrutacyjny SG', url: 'https://rekrutacja.strazgraniczna.pl/' },
    ],
  },
  mosg: {
    id: 'mosg',
    code: 'MOSG',
    name: 'Morski Oddział Straży Granicznej',
    priorityLabel: 'Priorytet 2',
    address: 'ul. Oliwska 35, 80-563 Gdańsk',
    phone: '58 524 24 24 / 58 524 21 15 / kom. 797 337 256',
    email: 'nabor.mosg@strazgraniczna.pl',
    website:
      'https://www.morski.strazgraniczna.pl/mor/komenda/nabor-do-sluzby/25614,Nabor-do-sluzby.html',
    region: 'pomorskie i zachodniopomorskie (ochrona granicy morskiej, porty, lotnisko Gdańsk)',
    limit2027Note:
      'Strona MOSG nie opublikowała jeszcze limitu na 2027 r. (widnieje wpis z 2026 r.: 200 osób — 110 przygotowawcza, 90 kontraktowa; nabór kontraktowy ciągły). Ostatnia opublikowana lista wyników: 21.12.2026 r.',
    submissionNote:
      'Rejestracja w systemie elektronicznym „Nabór do służby w SG”, następnie kontakt telefoniczny w celu ustalenia terminu osobistego złożenia dokumentów w komendzie w Gdańsku lub podległych dywizjonach/placówkach.',
    upcomingExamNote:
      'Komenda w Gdańsku: rozmowy/test wiedzy 05.01, 12.01, 14.01, 19.01, 26.01; TSF 20.01 (Gdańsk), 22.01 (Szczecin); próbny TSF 13.01 (Gdańsk).',
    trialTsfPhone:
      'Próbny TSF MOSG: każdy 1. i 3. wtorek miesiąca o 9:00 (Gdańsk, ul. Oliwska 35 — potwierdź dzień wcześniej!). Koordynatorzy: 797 337 256, 721 961 599, 722 124 116 (zachodniopom.: 721 960 123 / 124).',
    salaryNote:
      'Służba kontraktowa (info MOSG): poniżej 26 lat bez wysługi — ok. 6 000 zł netto + trzynastka i dodatki.',
    submissionLocations: [
      'Gdańsk (Komenda MOSG), ul. Oliwska 35 · tel. 58 524 24 24',
      'PSG Gdynia, Al. Solidarności 1B · tel. 58 627 35 38 / 785 903 457 (od 24.11.2025)',
      'PSG Szczecin, ul. Żołnierska 4 · tel. 91 466 55 73',
      'Pomorski Dywizjon SG Świnoujście, ul. Grodzka 4 · tel. 91 322 52 63',
      'PSG Elbląg, Krynica Morska, Władysławowo, Ustka, Kołobrzeg, Darłowo, Rewal',
    ],
    extraLinks: [
      {
        label: 'Aplikacja „Nabór SG” (MOSG)',
        url: 'https://strazgraniczna.pl/pra/work/r23,Morski-Oddzial-Strazy-Granicznej.html',
      },
      {
        label: 'Wzór podania (DOCX)',
        url: 'https://www.morski.strazgraniczna.pl/download/3/239371/wzorpodania1.docx',
      },
      {
        label: 'Kwestionariusz NOWY (PDF)',
        url: 'https://www.morski.strazgraniczna.pl/download/3/304626/Kwestionariuszosobowy-NOWYod22012025.pdf',
      },
      {
        label: 'Wzór kwestionariusza (PDF)',
        url: 'https://www.morski.strazgraniczna.pl/download/3/304911/WZORNOWEGOKWESTIONARIUSZA.pdf',
      },
      {
        label: 'Czeklista Pomorskie (PDF)',
        url: 'https://www.morski.strazgraniczna.pl/download/3/308324/CzeklistaPomorskie.pdf',
      },
      {
        label: 'ABO (PDF)',
        url: 'https://www.morski.strazgraniczna.pl/download/3/234112/AnkietaBezpieczenstwa2023r.pdf',
      },
      { label: 'Portal rekrutacyjny SG', url: 'https://rekrutacja.strazgraniczna.pl/' },
    ],
  },
  posg: {
    id: 'posg',
    code: 'POSG',
    name: 'Podlaski Oddział Straży Granicznej',
    priorityLabel: 'Ostateczność',
    address: 'ul. gen. Józefa Bema 100, 15-370 Białystok',
    phone: '85 714 55 33 (pn. 8:00–18:00, wt.–pt. 8:00–15:00)',
    email: 'nabor.posg@strazgraniczna.pl',
    website:
      'https://www.podlaski.strazgraniczna.pl/pod/praca/nabor-do-sluzby-1/64200,Nabor-do-sluzby-przygotowawczej-lub-kontraktowej-w-POSG.html',
    region: 'podlaskie (ochrona granicy zewnętrznej UE)',
    limit2027Note:
      'Status otwarty (aktualizacja 10.12.2026 r.). Limit 2027: do 65 osób w służbie przygotowawczej/stałej (8 marca: do 35, 28 czerwca: do 30) + do 12 w służbie kontraktowej.',
    submissionNote:
      'Termin wizyty ustal telefonicznie (85 714 55 33) lub przez aplikację „Nabór SG” (wyznaczony termin należy potwierdzić). Dokumenty składasz osobiście w biurze przepustek Komendy POSG (kopie + oryginały do wglądu).',
    upcomingExamNote:
      'Test wiedzy (decyzja Komendanta POSG z 09.12.2026 r.): 11–12 stycznia 2027 r., forma pisemna.',
    trialTsfPhone: 'Próbny TSF POSG: kom. 505 713 390 · stacj. 85 714 55 05 / 51 49 / 54 68',
    salaryNote:
      'Zarobki (stawki 2026, do 26 lat bez PIT): przygotowawcza od 6 534,10 zł brutto (~5 946,03 zł netto); po szkoleniu podoficerskim od 7 204,50 zł brutto (~6 556,09 zł netto); kontraktowa od 6 584,50 zł brutto (~5 991,89 zł netto) + dodatek graniczny.',
    extraLinks: [
      {
        label: 'Aplikacja „Nabór SG” (POSG)',
        url: 'https://strazgraniczna.pl/pra/work/r21,Podlaski-Oddzial-Strazy-Granicznej.html',
      },
      {
        label: 'Pliki do pobrania (POSG)',
        url: 'https://www.podlaski.strazgraniczna.pl/pod/praca/nabor-do-sluzby-1/sluzba-przygotowawcza-i-stala/pliki-do-pobrania/64228,Pliki-do-pobrania.html',
      },
      {
        label: 'Wykaz certyfikatów językowych (PDF)',
        url: 'https://podlaski.strazgraniczna.pl/download/15/305914/Wykazdokumentowpotwierdzajacychstopienznajomoscijezykaobcegoorazkryteriajegoocen.pdf',
      },
      {
        label: 'Portal rekrutacyjny SG',
        url: 'https://rekrutacja.strazgraniczna.pl/',
      },
    ],
  },
};

export const KSP_UNIT_INFO = {
  code: 'KSP',
  name: 'Komenda Stołeczna Policji — Wydział Doboru',
  address: 'Al. Jana Pawła II 27 (budynek Atrium Centrum), 00-867 Warszawa',
  hours: 'pon. i śr. 8:00–18:00 · wt., czw., pt. 8:00–16:00',
  phone: 'Sekretariat: 47 72 324 56 · Kancelaria: 47 72 324 28 · Dobór: 47 723-24-30 / 51 / 54 / 59 / 65 / 69 / 97',
  email: 'dobor@ksp.policja.gov.pl · kancelaria.dobor@ksp.policja.gov.pl',
  website: 'https://rekrutacja-ksp.policja.gov.pl',
  intakes2027: ['2027-06-15', '2027-09-29', '2027-12-30'],
  limit2027Note:
    'W całym 2027 r. Policja planuje przyjąć co najmniej 2 800 nowych funkcjonariuszy. Dokumenty można składać przez cały rok (osobiście, pocztą lub elektronicznie przez ePUAP).',
  salaryNote:
    'Netto DO 26 LAT (ulga PIT): szkolenie podstawowe (6,5 mies.) ~6 360 zł · po szkoleniu (poza OPP) ~6 790 zł · OPP Warszawa ~7 300 zł (+ mundurówka, trzynastka, równoważnik za remont, dopłata do wypoczynku). Powyżej 26 lat: ~5 850 / 6 220 / 6 740 zł.',
  submissionNote:
    'Al. Jana Pawła II 27 (Atrium Centrum — najpierw recepcja), KSP ul. Nowolipie 2, OPP Piaseczno (ul. Puławska 44e), KRP I–VII i 9 KPP, poczta lub ePUAP („Wstąp do Policji”).',
  extraLinks: [
    {
      label: 'Materiały do pobrania (KSP)',
      url: 'https://rekrutacja-ksp.policja.gov.pl/wpd/do-pobrania/119341,Materialy-do-pobrania.html',
    },
    {
      label: 'Podanie (DOCX)',
      url: 'https://rekrutacja-ksp.policja.gov.pl/download/200/305856/PodanieoprzyjeciedosluzbywPolicji.docx',
    },
    {
      label: 'Kwestionariusz marzec 2025 (PDF)',
      url: 'https://rekrutacja-ksp.policja.gov.pl/download/200/278562/kwestionariuszosobowymarzec2025.pdf',
    },
    {
      label: 'Ankieta bezpieczeństwa 2025 (PDF)',
      url: 'https://rekrutacja-ksp.policja.gov.pl/download/200/288967/ankieta2025wrzesien.pdf',
    },
    {
      label: 'Jak wypełnić ABO (DOCX)',
      url: 'https://rekrutacja-ksp.policja.gov.pl/download/200/278561/szczegolowewskazowkiwypelnianiaABO-kandydaci.docx',
    },
    {
      label: 'Oświadczenie o tatuażu (PDF)',
      url: 'https://rekrutacja-ksp.policja.gov.pl/download/200/244166/Oswiadczenieotatuazach.pdf',
    },
    {
      label: 'ePUAP („Wstąp do Policji”)',
      url: 'https://epuap.gov.pl/wps/portal',
    },
  ],
};

export const OFFICIAL_DATES_2027 = [
  { date: '2027-03-08', label: 'SG — Nabór 1 (Plan A)', formation: 'sg' as const, detail: 'Do 225 osób w skali kraju (NwOSG: do 35, POSG: do 35).' },
  { date: '2027-06-15', label: 'Policja (KSP) — Przyjęcie czerwiec', formation: 'policja' as const, detail: 'Pierwsze oficjalne wcielenie Policji w 2027 r.' },
  { date: '2027-06-28', label: 'SG — Nabór 2 (Plan B)', formation: 'sg' as const, detail: 'Do 225 osób w skali kraju (NwOSG: do 30, POSG: do 30).' },
  { date: '2027-09-29', label: 'Policja (KSP) — Przyjęcie wrzesień', formation: 'policja' as const, detail: 'Drugie oficjalne wcielenie Policji w 2027 r.' },
  { date: '2027-12-30', label: 'Policja (KSP) — Przyjęcie grudzień', formation: 'policja' as const, detail: 'Trzecie oficjalne wcielenie Policji w 2027 r.' },
];
