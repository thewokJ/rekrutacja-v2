import type { CalendarEvent } from '../types/app';

export type StudyProgramId = 'apwsz-oficerskie' | 'wssg-dzienne' | 'wssg-zaoczne';

export interface StudyTimelineItem {
  id: string;
  date: string; // YYYY-MM-DD (orientacyjny dla cyklu 2027/2028)
  dateLabel: string;
  title: string;
  note: string;
  isTentative: boolean;
}

export interface StudyChecklistItem {
  id: string;
  label: string;
  detail: string;
}

export interface StudyProgram {
  id: StudyProgramId;
  formation: 'sg' | 'policja';
  shortTabLabel: string;
  school: string;
  city: string;
  title: string;
  modeLabel: string;
  duration: string;
  degreeAndRank: string;
  limitLabel: string;
  feeLabel: string;
  referenceCycle: string;
  whoCanApply: string;
  address: string;
  phone: string;
  email: string;
  summary: string;
  requirements: string[];
  maturaCriteria?: {
    mandatory: string[];
    elective: string[];
    note: string;
  };
  timeline: StudyTimelineItem[];
  checklist: StudyChecklistItem[];
  importantNotes: string[];
  links: { label: string; url: string }[];
}

export const STUDY_PROGRAMS: StudyProgram[] = [
  {
    id: 'apwsz-oficerskie',
    formation: 'policja',
    shortTabLabel: 'APwSz · Oficerskie',
    school: 'Akademia Policji w Szczytnie',
    city: 'Szczytno',
    title: 'Nauka o Policji — studia oficerskie',
    modeLabel: 'Stacjonarne I stopnia (profil praktyczny)',
    duration: '4 lata (8 semestrów)',
    degreeAndRank: 'Licencjat + egzamin oficerski → podkomisarz',
    limitLabel: '120 miejsc (cykl 2026/2027, rozdział na KWP/KSP)',
    feeLabel: '85 zł (opłata w systemie IRK)',
    referenceCycle: 'Wzorzec cyklu 2026/2027 — monitoruj ogłoszenie na 2027/2028',
    whoCanApply:
      'Kandydaci do służby w Policji (cywile po maturze), którzy pozytywnie przeszli dobór w KSP/KWP i złożyli oświadczenie/akces na kierunek.',
    address: 'ul. Marszałka Józefa Piłsudskiego 111, 12-100 Szczytno',
    phone: 'Sprawdź bieżące numery na akademiapolicji.edu.pl (sekcja Kandydat)',
    email: 'Kontakt przez system IRK (irk.apol.edu.pl)',
    summary:
      'Czteroletnia ścieżka oficerska od razu od startu służby. Na 1. roku realizujesz program szkolenia zawodowego podstawowego i praktyki w jednostkach, stając się funkcjonariuszem Policji. Po ukończeniu studiów i zdaniu egzaminu oficerskiego uzyskujesz pierwszy stopień oficerski (podkomisarz).',
    requirements: [
      'Pozytywne zakończenie postępowania kwalifikacyjnego do służby w Policji i wpis na listę kandydatów zatwierdzoną przez przełożonego (KSP/KWP).',
      'Złożenie pisemnego oświadczenia (akcesu) o chęci podjęcia studiów na kierunku „Nauka o Policji” w Wydziale Doboru KSP/KWP.',
      'Posiadanie świadectwa dojrzałości (matury).',
      'Rejestracja w systemie Internetowej Rejestracji Kandydatów (IRK: irk.apol.edu.pl) i wniesienie opłaty rekrutacyjnej.',
      'Osoby z maturą zagraniczną zdają pisemny egzamin wstępny.',
    ],
    maturaCriteria: {
      mandatory: ['Język polski', 'Język obcy nowożytny'],
      elective: [
        'Historia',
        'Geografia',
        'Matematyka',
        'Wiedza o społeczeństwie (WOS)',
        'Fizyka',
        'Chemia',
        'Biologia',
      ],
      note: 'O kolejności przyjęć w ramach limitu decyduje konkurs wyników maturalnych (jeden przedmiot do wyboru na poziomie pisemnym).',
    },
    timeline: [
      {
        id: 'ap-irk',
        date: '2027-07-13',
        dateLabel: 'połowa lipca – koniec sierpnia (wzorzec: 13.07–28.08.2026)',
        title: 'Rejestracja w IRK i opłata rekrutacyjna (APwSz)',
        note: 'Równolegle musisz być już na liście kandydatów po doborze w KSP/KWP — dlatego dokumenty do KSP złóż dużo wcześniej!',
        isTentative: true,
      },
      {
        id: 'ap-exam',
        date: '2027-09-01',
        dateLabel: 'początek września (wzorzec: 01.09.2026)',
        title: 'Egzamin wstępny pisemny (wyłącznie matury zagraniczne)',
        note: 'Nie dotyczy standardowej polskiej matury.',
        isTentative: true,
      },
      {
        id: 'ap-list',
        date: '2027-09-04',
        dateLabel: 'ok. 4 września (wzorzec: 04.09.2026)',
        title: 'Ogłoszenie listy zakwalifikowanych w IRK',
        note: 'Sprawdź wynik na koncie IRK i przygotuj dokumenty.',
        isTentative: true,
      },
      {
        id: 'ap-docs',
        date: '2027-09-15',
        dateLabel: 'połowa września (wzorzec: do 15.09.2026)',
        title: 'Osobiste złożenie kompletu dokumentów w APwSz',
        note: 'Potwierdzenie zamiaru podjęcia nauki; dobieranie z rezerwy zwykle do ok. 18.09.',
        isTentative: true,
      },
      {
        id: 'ap-start',
        date: '2027-10-01',
        dateLabel: '1 października',
        title: 'Inauguracja roku akademickiego (APwSz)',
        note: 'Rozpoczęcie studiów oficerskich „Nauka o Policji”.',
        isTentative: true,
      },
    ],
    checklist: [
      {
        id: 'st-ap-ksp',
        label: 'Pozytywny wynik doboru w KSP / KWP (lista kandydatów)',
        detail: 'Bez przejścia pełnego postępowania kwalifikacyjnego do Policji nie możesz zostać przyjęty.',
      },
      {
        id: 'st-ap-akces',
        label: 'Oświadczenie (akces) w Wydziale Doboru KSP',
        detail: 'Zgłoś chęć studiowania na kierunku „Nauka o Policji” odpowiednio wcześniej.',
      },
      {
        id: 'st-ap-matura',
        label: 'Świadectwo dojrzałości (oryginał + kopia)',
        detail: 'Konkurs wyników: j. polski, j. obcy + 1 przedmiot do wyboru.',
      },
      {
        id: 'st-ap-irk',
        label: 'Konto i zgłoszenie w systemie IRK (irk.apol.edu.pl)',
        detail: 'Wprowadź wyniki maturalne i pobierz formularze.',
      },
      {
        id: 'st-ap-oplata',
        label: 'Opłata rekrutacyjna (85 zł)',
        detail: 'Przelew na indywidualne konto wygenerowane w IRK przed końcem rejestracji.',
      },
      {
        id: 'st-ap-skierowanie',
        label: 'Skierowanie / zgoda jednostki Policji i osobiste złożenie dokumentów',
        detail: 'Weryfikowane po liście zakwalifikowanych (ok. 9–15 września).',
      },
    ],
    importantNotes: [
      'Studenci od 1. roku są funkcjonariuszami Policji (pobierają uposażenie i realizują szkolenie podstawowe).',
      'Limit miejsc (120 w cyklu 2026/2027) jest dzielony na poszczególne garnizony (KSP/KWP) proporcjonalnie do stanu etatowego.',
      'Alternatywa już w służbie: Szkolenie Zawodowe Oficerskie (SZO) w APwSz dla funkcjonariuszy z wykształceniem wyższym i skierowaniem przełożonego.',
      'Ponieważ nabór na studia wymaga wcześniejszego przejścia rekrutacji do Policji, złożenie papierów w KSP już na początku 2027 r. daje bezpieczny zapas pod nabór jesienny 2027/2028.',
    ],
    links: [
      { label: 'Strona główna APwSz', url: 'https://akademiapolicji.edu.pl/' },
      { label: 'System IRK APwSz', url: 'https://irk.apol.edu.pl/' },
      { label: 'Rekrutacja KSP (dobór)', url: 'https://rekrutacja-ksp.policja.gov.pl/' },
    ],
  },
  {
    id: 'wssg-dzienne',
    formation: 'sg',
    shortTabLabel: 'WSSG · Dzienne',
    school: 'Wyższa Szkoła Straży Granicznej',
    city: 'Koszalin',
    title: 'Bezpieczeństwo granicy państwowej — studia dzienne',
    modeLabel: 'Stacjonarne I stopnia (profil praktyczny)',
    duration: '3 lata (6 semestrów)',
    degreeAndRank: 'Licencjat + mianowanie na mł. chorążego SG',
    limitLabel: 'Wg corocznej uchwały Senatu WSSG (sprawdź BIP)',
    feeLabel: 'Brak / wg uchwały rekrutacyjnej (sprawdź IRK)',
    referenceCycle: 'Uchwała nr 12 z 25.06.2025 (cykl 2026/2027) — sprawdzaj 2027/2028',
    whoCanApply:
      'Kandydaci do służby w Straży Granicznej (po procedurze kwalifikacyjnej) oraz funkcjonariusze skierowani przez formację.',
    address: 'ul. Marszałka Józefa Piłsudskiego 92, 75-531 Koszalin',
    phone: '+48 (94) 344 49 00',
    email: 'dziekanat.wssg@strazgraniczna.pl',
    summary:
      'Sztandarowe dzienne (stacjonarne) studia mundurowe w Koszalinie łączące wykształcenie akademickie z praktycznym przygotowaniem do służby w Straży Granicznej oraz możliwością uzyskania tytułu licencjata i stopnia młodszego chorążego SG.',
    requirements: [
      'Posiadanie świadectwa dojrzałości (matury).',
      'Przejście procedury kwalifikacyjnej do służby w Straży Granicznej (test wiedzy, rozmowa, TSF, psycholog, wariograf, komisja lekarska MSWiA) — wyłącznie obywatelstwo polskie.',
      'Złożenie ankiety osobowej, oświadczenia woli oraz skierowania (wzory publikowane w BIP WSSG).',
      'Rejestracja w systemie IRK WSSG (irk.wssg.strazgraniczna.pl) zgodnie z uchwałą na dany rok akademicki.',
    ],
    timeline: [
      {
        id: 'wssg-d-uchwala',
        date: '2027-06-25',
        dateLabel: 'lato (rok przed / na bieżąco w BIP)',
        title: 'Sprawdź uchwałę rekrutacyjną WSSG (studia stacjonarne)',
        note: 'Uchwała na 2026/2027 została przyjęta 25.06.2025 r. — sprawdzaj aktualne limity i harmonogram w BIP.',
        isTentative: true,
      },
      {
        id: 'wssg-d-irk',
        date: '2027-07-15',
        dateLabel: 'wakacje (wg aktualnego harmonogramu WSSG)',
        title: 'Rejestracja IRK WSSG i złożenie dokumentów / skierowania',
        note: 'Miej gotową maturę oraz zakończone lub zaawansowane postępowanie w oddziale SG (NwOSG/MOSG/POSG).',
        isTentative: true,
      },
      {
        id: 'wssg-d-start',
        date: '2027-10-01',
        dateLabel: 'październik',
        title: 'Inauguracja roku akademickiego (WSSG Koszalin)',
        note: 'Uroczysta immatrykulacja studentów stacjonarnych i niestacjonarnych.',
        isTentative: true,
      },
    ],
    checklist: [
      {
        id: 'st-wd-matura',
        label: 'Świadectwo dojrzałości (matura)',
        detail: 'Wymagane do przyjęcia na studia I stopnia.',
      },
      {
        id: 'st-wd-nabor',
        label: 'Zaliczone postępowanie kwalifikacyjne do SG (lub w toku)',
        detail: 'WSSG jest uczelnią służb państwowych MSWiA.',
      },
      {
        id: 'st-wd-ankieta',
        label: 'Ankieta osobowa + oświadczenie woli + skierowanie',
        detail: 'Aktualne wzory pobierz z zakładki „Studia → Rekrutacja” w BIP WSSG.',
      },
      {
        id: 'st-wd-irk',
        label: 'Rejestracja w systemie IRK WSSG (irk.wssg.strazgraniczna.pl)',
        detail: 'Potwierdź dokładne terminy w bieżącej uchwale.',
      },
    ],
    importantNotes: [
      'WSSG powstała w 2023 r. na bazie Centralnego Ośrodka Szkolenia Straży Granicznej (COSSG) w Koszalinie.',
      'Studia mają charakter mundurowy i profil praktyczny — łączą teorię z przygotowaniem zawodowym w SG.',
      'Przed składaniem papierów zadzwoń do Dziekanatu lub wybranego oddziału SG (NwOSG/MOSG/POSG) i potwierdź zasady skierowania na studia w roku 2027/2028.',
    ],
    links: [
      { label: 'Strona główna / BIP WSSG', url: 'https://wssg.strazgraniczna.pl/' },
      { label: 'System IRK WSSG', url: 'https://irk.wssg.strazgraniczna.pl/' },
      { label: 'Portal rekrutacyjny SG', url: 'https://rekrutacja.strazgraniczna.pl/' },
    ],
  },
  {
    id: 'wssg-zaoczne',
    formation: 'sg',
    shortTabLabel: 'WSSG · Zaoczne',
    school: 'Wyższa Szkoła Straży Granicznej',
    city: 'Koszalin',
    title: 'Administrowanie bezpieczeństwem granicy państwowej — zaoczne',
    modeLabel: 'Niestacjonarne (zaoczne) I stopnia',
    duration: '3 lata (6 semestrów, tryb zjazdowy)',
    degreeAndRank: 'Licencjat (podniesienie kwalifikacji w służbie)',
    limitLabel: 'Wg corocznej uchwały Senatu WSSG (sprawdź BIP)',
    feeLabel: 'Wg uchwały rekrutacyjnej WSSG (sprawdź BIP)',
    referenceCycle: 'Uchwała nr 30 z 15.12.2025 (cykl 2026/2027) — sprawdzaj 2027/2028',
    whoCanApply:
      'Dedykowane głównie funkcjonariuszom służby stałej Straży Granicznej chcącym zdobyć wykształcenie wyższe bez odrywania się od służby.',
    address: 'ul. Marszałka Józefa Piłsudskiego 92, 75-531 Koszalin',
    phone: '+48 (94) 344 49 00',
    email: 'dziekanat.wssg@strazgraniczna.pl',
    summary:
      'Studia niestacjonarne (zaoczne) w Koszalinie stworzone z myślą o funkcjonariuszach SG podnoszących kwalifikacje w trakcie pełnienia służby. Dobra ścieżka „krok 2”, jeśli najpierw wejdziesz do służby (np. w NwOSG 8 marca lub 28 czerwca 2027 r.).',
    requirements: [
      'Świadectwo dojrzałości (matura).',
      'Status funkcjonariusza SG (głównie służba stała — sprawdź szczegółowe kryteria i wyjątki w aktualnej uchwale Senatu WSSG).',
      'Zgoda / skierowanie przełożonego służbowego (zgodnie z procedurą wewnętrzną SG).',
      'Wypełniona ankieta osobowa, oświadczenie woli i rejestracja w systemie IRK WSSG.',
    ],
    timeline: [
      {
        id: 'wssg-z-uchwala',
        date: '2027-01-15',
        dateLabel: 'zima / grudzień roku poprzedniego (wzorzec: 15.12.2025)',
        title: 'Sprawdź uchwałę WSSG dla studiów niestacjonarnych',
        note: 'Uchwała nr 30 na cykl 2026/2027 była podjęta w grudniu 2025 r.',
        isTentative: true,
      },
      {
        id: 'wssg-z-skierowanie',
        date: '2027-06-30',
        dateLabel: 'wiosna / lato (przed startem roku akad.)',
        title: 'Wniosek o skierowanie na studia zaoczne (dla funkcjonariuszy)',
        note: 'Po przyjęciu do SG możesz zapytać przełożonego o przyszłą ścieżkę studiów zaocznych.',
        isTentative: true,
      },
      {
        id: 'wssg-z-start',
        date: '2027-10-01',
        dateLabel: 'październik',
        title: 'Rozpoczęcie roku akademickiego (WSSG zaoczne)',
        note: 'Inauguracja i pierwsze zjazdy zgodnie z harmonogramem uczelni.',
        isTentative: true,
      },
    ],
    checklist: [
      {
        id: 'st-wz-matura',
        label: 'Świadectwo dojrzałości (matura)',
        detail: 'Podstawowy wymóg formalny na studia I stopnia.',
      },
      {
        id: 'st-wz-sluzba',
        label: 'Weryfikacja statusu w służbie i zasad skierowania',
        detail: 'Głównie dla funkcjonariuszy służby stałej — potwierdź w dziale kadr / dziekanacie.',
      },
      {
        id: 'st-wz-docs',
        label: 'Ankieta osobowa + oświadczenie woli + skierowanie',
        detail: 'Aktualne wzory w BIP WSSG.',
      },
      {
        id: 'st-wz-irk',
        label: 'Rejestracja w systemie IRK WSSG',
        detail: 'irk.wssg.strazgraniczna.pl.',
      },
    ],
    importantNotes: [
      'Świetny wariant długoterminowy: najpierw przyjęcie do służby (2027), potem zdobycie tytułu licencjata zaocznie równolegle ze służbą.',
      'Wymagania, ewentualne opłaty oraz limity miejsc są publikowane co roku osobną uchwałą w BIP WSSG.',
      'Kontakt w sprawach szczegółowych: Dziekanat WSSG (dziekanat.wssg@strazgraniczna.pl, tel. 94 344 49 00).',
    ],
    links: [
      { label: 'Strona główna / BIP WSSG', url: 'https://wssg.strazgraniczna.pl/' },
      { label: 'System IRK WSSG', url: 'https://irk.wssg.strazgraniczna.pl/' },
      { label: 'Portal rekrutacyjny SG', url: 'https://rekrutacja.strazgraniczna.pl/' },
    ],
  },
];

export const STUDIES_COMPARISON = [
  {
    aspect: 'Uczelnia i lokalizacja',
    apwsz: 'Akademia Policji w Szczytnie',
    wssgDay: 'WSSG Koszalin (ul. Piłsudskiego 92)',
    wssgExt: 'WSSG Koszalin (ul. Piłsudskiego 92)',
  },
  {
    aspect: 'Kierunek i tryb',
    apwsz: 'Nauka o Policji · stacjonarne (4 lata)',
    wssgDay: 'Bezpieczeństwo granicy państwowej · dzienne (3 lata)',
    wssgExt: 'Administrowanie bezpieczeństwem granicy państwowej · zaoczne (3 lata)',
  },
  {
    aspect: 'Tytuł i stopień po ukończeniu',
    apwsz: 'Licencjat + egzamin oficerski (podkomisarz)',
    wssgDay: 'Licencjat + młodszy chorąży SG',
    wssgExt: 'Licencjat (rozwój kwalifikacji w służbie)',
  },
  {
    aspect: 'Dla kogo?',
    apwsz: 'Kandydaci po doborze w KSP/KWP (już na liście)',
    wssgDay: 'Kandydaci do SG / funkcjonariusze (procedura SG)',
    wssgExt: 'Głównie funkcjonariusze służby stałej SG',
  },
  {
    aspect: 'Limit i opłata (ref. 2026/2027)',
    apwsz: '120 miejsc · opłata 85 zł w IRK',
    wssgDay: 'Wg uchwały Senatu WSSG (BIP)',
    wssgExt: 'Wg uchwały Senatu WSSG (BIP)',
  },
  {
    aspect: 'Główne terminy (wzorzec)',
    apwsz: 'IRK: 13.07–28.08 · dokumenty: do 15.09 · start: 1.10',
    wssgDay: 'Uchwała: czerwiec · IRK: lato · start: październik',
    wssgExt: 'Uchwała: grudzień · skierowania: lato · start: październik',
  },
];

/** Builds deduplicated CalendarEvents for a study program without touching existing manual events. */
export function buildStudyCalendarEvents(
  program: StudyProgram,
  existingEvents: CalendarEvent[]
): { events: CalendarEvent[]; addedCount: number } {
  const existingIds = new Set(existingEvents.map((e) => e.id));
  const additions: CalendarEvent[] = [];

  for (const item of program.timeline) {
    const id = `auto-study-${program.id}-${item.id}`;
    if (existingIds.has(id)) continue;
    additions.push({
      id,
      date: item.date,
      title: `${item.title}${item.isTentative ? ' (orient.)' : ''}`,
      description: `${item.dateLabel} — ${item.note}`,
      category: 'rekrutacja',
      formation: program.formation,
      done: false,
    });
  }

  return {
    events: [...existingEvents, ...additions].sort((a, b) => a.date.localeCompare(b.date)),
    addedCount: additions.length,
  };
}
