import type { QuestionCategory, QuizQuestion } from '../types/app';

export const SG_OFFICIAL_SOURCE = 'Oficjalne przykładowe pytania SG (strazgraniczna.pl)';
export const POLICJA_OFFICIAL_SOURCE = 'Akademia Policji w Szczytnie — pytania2025.pdf';
export const POLICJA_OFFICIAL_SOURCE_NOTE =
  'Akademia Policji w Szczytnie (pytania2025.pdf) publikuje wyłącznie 216 trzonów pytań bez wariantów A–D i bez oficjalnego klucza odpowiedzi. Warianty i odpowiedzi zweryfikowano na podstawie przepisów prawa.';

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  wspolne_ustroj: 'Ustrój RP i Konstytucja',
  sg_prawo: 'SG · Prawo i administracja',
  sg_formacja: 'SG · Formacja, zadania, stopnie',
  sg_aktualia: 'SG · Wiedza ogólna, UE, NATO, granice',
  pol_ustawa: 'Policja · Ustawa, struktura, stopnie',
  pol_prawo: 'Policja · KK, KPK i KW',
  pol_prd: 'Policja · Prawo o ruchu drogowym',
};

export type QuestionSourceGroup = 'starter' | 'official_sg' | 'official_pol' | 'custom';

export function getQuestionSourceGroup(q: QuizQuestion): QuestionSourceGroup {
  if (q.isCustom) return 'custom';
  if (q.id.startsWith('sg-off-') || q.source === SG_OFFICIAL_SOURCE) return 'official_sg';
  if (q.id.startsWith('pol-2025-') || q.source === POLICJA_OFFICIAL_SOURCE) return 'official_pol';
  return 'starter';
}

export const STARTER_QUESTIONS: QuizQuestion[] = [
  // ================= WSPÓLNE: USTRÓJ RP I KONSTYTUCJA =================
  {
    id: 'q-u-1',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Który akt prawny stanowi najwyższe prawo Rzeczypospolitej Polskiej?',
    options: ['Ustawa zasadnicza UE', 'Konstytucja RP z 2 kwietnia 1997 r.', 'Kodeks karny', 'Ustawa o Radzie Ministrów'],
    correctIndex: 1,
    explanation: 'Zgodnie z art. 8 ust. 1 Konstytucji RP z dnia 2 kwietnia 1997 r., Konstytucja jest najwyższym prawem Rzeczypospolitej Polskiej.',
    source: 'Art. 8 Konstytucji RP',
  },
  {
    id: 'q-u-2',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Ilu posłów wchodzi w skład Sejmu RP, a ilu senatorów w skład Senatu RP?',
    options: ['460 posłów i 100 senatorów', '450 posłów i 100 senatorów', '460 posłów i 120 senatorów', '500 posłów i 100 senatorów'],
    correctIndex: 0,
    explanation: 'Sejm składa się z 460 posłów (art. 96), a Senat ze 100 senatorów (art. 97 Konstytucji RP).',
    source: 'Art. 96–97 Konstytucji RP',
  },
  {
    id: 'q-u-3',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Ile lat trwa kadencja Prezydenta RP?',
    options: ['4 lata', '5 lat', '6 lat', '7 lat'],
    correctIndex: 1,
    explanation: 'Prezydent RP wybierany jest na pięcioletnią kadencję i może być ponownie wybrany tylko raz.',
    source: 'Art. 127 Konstytucji RP',
  },
  {
    id: 'q-u-4',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Ile lat musi mieć ukończone obywatel Polski, aby kandydować na Prezydenta RP?',
    options: ['21 lat', '30 lat', '35 lat', '40 lat'],
    correctIndex: 2,
    explanation: 'Bierne prawo wyborcze: poseł 21 lat, senator 30 lat, Prezydent RP 35 lat.',
    source: 'Art. 127 ust. 3 Konstytucji RP',
  },
  {
    id: 'q-u-5',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Które z poniższych NIE jest źródłem powszechnie obowiązującego prawa w Polsce?',
    options: ['Konstytucja', 'Ustawa', 'Rozporządzenie', 'Uchwała Rady Ministrów'],
    correctIndex: 3,
    explanation: 'Uchwały Rady Ministrów oraz zarządzenia Prezesa RM i ministrów mają charakter wewnętrzny i obowiązują tylko jednostki podległe organowi.',
    source: 'Art. 87 i 93 Konstytucji RP',
  },
  {
    id: 'q-u-6',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Kto sprawuje w Polsce władzę wykonawczą?',
    options: ['Sejm i Senat', 'Prezydent RP i Rada Ministrów', 'Sądy i Trybunały', 'Najwyższa Izba Kontroli'],
    correctIndex: 1,
    explanation: 'Władza ustawodawcza: Sejm i Senat. Wykonawcza: Prezydent RP i Rada Ministrów. Sądownicza: sądy i trybunały.',
    source: 'Art. 10 Konstytucji RP',
  },
  {
    id: 'q-u-7',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Na jak długo można wprowadzić stan wyjątkowy w Polsce (pierwszy okres)?',
    options: ['Do 30 dni', 'Do 60 dni', 'Do 90 dni', 'Do 180 dni'],
    correctIndex: 2,
    explanation: 'Stan wyjątkowy wprowadza Prezydent RP na wniosek Rady Ministrów na czas oznaczony, nie dłuższy niż 90 dni (przedłużenie raz do 60 dni za zgodą Sejmu).',
    source: 'Art. 230 Konstytucji RP',
  },
  {
    id: 'q-u-8',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Który organ kontroluje działalność organów administracji rządowej i finansów publicznych?',
    options: ['RPO', 'NIK', 'KRS', 'NBP'],
    correctIndex: 1,
    explanation: 'Najwyższa Izba Kontroli (NIK) jest naczelnym organem kontroli państwowej podległym Sejmowi.',
    source: 'Art. 202 Konstytucji RP',
  },
  {
    id: 'q-u-9',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'W jakim maksymalnym czasie od zatrzymania osoba zatrzymana musi zostać przekazana do dyspozycji sądu?',
    options: ['12 godzin', '24 godziny', '48 godzin', '72 godziny'],
    correctIndex: 2,
    explanation: 'Zgodnie z art. 41 ust. 3 Konstytucji RP zatrzymanego przekazuje się do dyspozycji sądu w ciągu 48 godzin; sąd ma kolejne 24 godziny na decyzję o areszcie.',
    source: 'Art. 41 Konstytucji RP',
  },
  {
    id: 'q-u-10',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Kto może wnieść inicjatywę ustawodawczą w Polsce?',
    options: [
      'Posłowie, Senat, Prezydent RP, Rada Ministrów i grupa co najmniej 100 000 obywateli',
      'Wyłącznie Rada Ministrów i Prezydent RP',
      'Wyłącznie posłowie i senatorowie',
      'Każdy obywatel posiadający pełną zdolność do czynności prawnych',
    ],
    correctIndex: 0,
    explanation: 'Inicjatywa ustawodawcza przysługuje posłom, Senatowi, Prezydentowi RP, Radzie Ministrów oraz grupie co najmniej 100 000 obywateli mających prawo wybierania do Sejmu.',
    source: 'Art. 118 Konstytucji RP',
  },
  {
    id: 'q-u-11',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Które z poniższych jest jednym z trzech stanów nadzwyczajnych przewidzianych w Konstytucji RP?',
    options: ['Stan zagrożenia ekonomicznego', 'Stan klęski żywiołowej', 'Stan gotowości policyjnej', 'Stan wzmożonej ochrony granic'],
    correctIndex: 1,
    explanation: 'Konstytucja przewiduje trzy stany nadzwyczajne: stan wojenny, stan wyjątkowy oraz stan klęski żywiołowej.',
    source: 'Art. 228 Konstytucji RP',
  },
  {
    id: 'q-u-12',
    formation: 'both',
    category: 'wspolne_ustroj',
    question: 'Ile wynosi kadencja Rzecznika Praw Obywatelskich (RPO)?',
    options: ['4 lata', '5 lat', '6 lat', '7 lat'],
    correctIndex: 1,
    explanation: 'RPO powołuje Sejm za zgodą Senatu na 5 lat.',
    source: 'Art. 209 Konstytucji RP',
  },

  // ================= SG: PRAWO I ADMINISTRACJA =================
  {
    id: 'q-sgp-1',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Jaki jest maksymalny czas załatwienia sprawy szczególnie skomplikowanej w postępowaniu administracyjnym (KPA)?',
    options: ['14 dni', '1 miesiąc', '2 miesiące', '3 miesiące'],
    correctIndex: 2,
    explanation: 'Zgodnie z art. 35 § 3 KPA załatwienie sprawy wymagającej postępowania wyjaśniającego następuje nie później niż w ciągu miesiąca, a szczególnie skomplikowanej — nie później niż w ciągu 2 miesięcy.',
    source: 'Art. 35 KPA',
  },
  {
    id: 'q-sgp-2',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Ile dni ma strona na wniesienie odwołania od decyzji administracyjnej wydanej w I instancji?',
    options: ['7 dni', '14 dni', '21 dni', '30 dni'],
    correctIndex: 1,
    explanation: 'Odwołanie wnosi się w terminie 14 dni od dnia doręczenia decyzji (na zażalenie przypada 7 dni).',
    source: 'Art. 129 KPA',
  },
  {
    id: 'q-sgp-3',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Na jaki maksymalny okres co do zasady może przebywać w strefie Schengen cudzoziemiec w ruchu bezwizowym (obywatel państwa trzeciego)?',
    options: ['30 dni w ciągu 90 dni', '60 dni w ciągu 120 dni', '90 dni w ciągu każdych 180 dni', '180 dni w ciągu roku'],
    correctIndex: 2,
    explanation: 'Standardowa zasada pobytu krótkoterminowego w strefie Schengen to maksymalnie 90 dni w ciągu każdego 180-dniowego okresu.',
    source: 'Kodeks graniczny Schengen',
  },
  {
    id: 'q-sgp-4',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Jaka jest zasada dwuinstancyjności postępowania administracyjnego?',
    options: [
      'Każdą sprawę rozpoznają dwa sądy cywilne',
      'Od decyzji wydanej w I instancji przysługuje odwołanie do organu II instancji',
      'Decyzja administracyjna wymaga podpisu dwóch urzędników',
      'Sprawę musi najpierw rozpatrzyć minister',
    ],
    correctIndex: 1,
    explanation: 'Postępowanie administracyjne jest dwuinstancyjne, chyba że przepis szczególny stanowi inaczej (art. 15 KPA).',
    source: 'Art. 15 KPA',
  },
  {
    id: 'q-sgp-5',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Kto stanowi organ odwoławczy w sprawach decyzji wydanych w I instancji przez Komendanta Placówki SG?',
    options: ['Minister Spraw Wewnętrznych i Administracji', 'Komendant Oddziału SG', 'Wojewoda', 'Szef Urzędu do Spraw Cudzoziemców'],
    correctIndex: 1,
    explanation: 'Komendanci placówek i dywizjonów SG podlegają komendantowi właściwego oddziału Straży Granicznej (organ wyższego stopnia w sprawach ogólnych; wyjątki przewidują ustawy szczególne, np. o cudzoziemcach).',
    source: 'Ustawa o Straży Granicznej',
  },
  {
    id: 'q-sgp-6',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Czym jest strefa nadgraniczna w Polsce (co do zasady)?',
    options: [
      'Obszar 1 km od linii granicy',
      'Obszar gmin przyległych do granicy państwowej (nie mniej niż 15 km w głąb)',
      'Terytorium wyłącznie trzech województw wschodnich',
      'Wyłącznie teren lotnisk międzynarodowych',
    ],
    correctIndex: 1,
    explanation: 'Strefa nadgraniczna obejmuje cały obszar gmin przyległych do granicy państwowej, a na odcinku morskim — do brzegu morskiego; szerokość nie powinna być mniejsza niż 15 km.',
    source: 'Ustawa o ochronie granicy państwowej',
  },
  {
    id: 'q-sgp-7',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Jaka jest szerokość pasa drogi granicznej?',
    options: ['5 m', '15 m', '50 m', '200 m'],
    correctIndex: 1,
    explanation: 'Pas drogi granicznej to obszar o szerokości 15 metrów, licząc w głąb kraju od linii granicy państwowej lub brzegu wód granicznych.',
    source: 'Ustawa o ochronie granicy państwowej',
  },
  {
    id: 'q-sgp-8',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Która ustawa reguluje użycie i wykorzystanie środków przymusu bezpośredniego oraz broni palnej przez SG i Policję?',
    options: [
      'Kodeks wykroczeń',
      'Ustawa z dnia 24 maja 2013 r. o środkach przymusu bezpośredniego i broni palnej',
      'Ustawa o zarządzaniu kryzysowym',
      'Kodeks postępowania administracyjnego',
    ],
    correctIndex: 1,
    explanation: 'Zasady użycia ŚPB i broni palnej są ujednolicone w ustawie z 24 maja 2013 r. o środkach przymusu bezpośredniego i broni palnej.',
    source: 'Ustawa o ŚPB i broni palnej',
  },
  {
    id: 'q-sgp-9',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'Jaka jest podstawowa zasada użycia broni palnej jako ŚPB / ostatecznego środka?',
    options: [
      'Można jej użyć zawsze przy niepodporządkowaniu się poleceniu',
      'Można jej użyć wyłącznie jako środka ostatecznego, w sposób wyrządzający możliwie najmniejszą szkodę',
      'Wolno jej użyć wyłącznie poza terenem zabudowanym',
      'Decyzję musi każdorazowo podjąć prokurator',
    ],
    correctIndex: 1,
    explanation: 'Zasada niezbędności i proporcjonalności: broń palną stosuje się tylko wtedy, gdy użycie ŚPB jest niewystarczające lub niemożliwe.',
    source: 'Ustawa o ŚPB i broni palnej',
  },
  {
    id: 'q-sgp-10',
    formation: 'sg',
    category: 'sg_prawo',
    question: 'W jakim maksymalnym terminie należy wydać decyzję w sprawie odwołania w KPA?',
    options: ['14 dni', '1 miesiąc', '2 miesiące', '3 miesiące'],
    correctIndex: 1,
    explanation: 'Załatwienie sprawy w postępowaniu odwoławczym powinno nastąpić w ciągu miesiąca od dnia otrzymania odwołania.',
    source: 'Art. 35 § 3 KPA',
  },

  // ================= SG: FORMACJA, ZADANIA, STOPNIE =================
  {
    id: 'q-sgf-1',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Kiedy przypada święto Straży Granicznej?',
    options: ['11 listopada', '16 maja', '24 lipca', '4 maja'],
    correctIndex: 1,
    explanation: 'Święto Straży Granicznej obchodzone jest 16 maja (w rocznicę rozpoczęcia służby w 1991 r.). 24 lipca to Święto Policji.',
    source: 'Ustawa o Straży Granicznej',
  },
  {
    id: 'q-sgf-2',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Ile oddziałów Straży Granicznej działa obecnie na terenie Polski?',
    options: ['7', '8', '9', '11'],
    correctIndex: 2,
    explanation: 'W Polsce funkcjonuje 9 oddziałów SG: Warmińsko-Mazurski, Podlaski, Nadbużański, Bieszczadzki, Karpacki, Śląski, Nadodrzański, Morski i Nadwiślański.',
    source: 'Struktura organizacyjna SG',
  },
  {
    id: 'q-sgf-3',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Jaki jest najniższy stopień służbowy w Straży Granicznej?',
    options: ['Posterunkowy SG', 'Szeregowy SG', 'Starszy szeregowy SG', 'Kapral SG'],
    correctIndex: 1,
    explanation: 'Korpus szeregowych SG tworzą: szeregowy SG i starszy szeregowy SG. (Posterunkowy to stopień w Policji).',
    source: 'Art. 31 Ustawy o SG',
  },
  {
    id: 'q-sgf-4',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Któremu ministrowi podlega Komendant Główny Straży Granicznej?',
    options: ['Ministrowi Obrony Narodowej', 'Ministrowi Spraw Wewnętrznych i Administracji', 'Ministrowi Sprawiedliwości', 'Ministrowi Spraw Zagranicznych'],
    correctIndex: 1,
    explanation: 'Komendant Główny SG jest centralnym organem administracji rządowej podległym ministrowi właściwemu do spraw wewnętrznych (MSWiA).',
    source: 'Art. 3 Ustawy o SG',
  },
  {
    id: 'q-sgf-5',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Kto powołuje Komendanta Głównego Straży Granicznej?',
    options: ['Prezydent RP', 'Sejm RP', 'Prezes Rady Ministrów na wniosek szefa MSWiA', 'Minister Obrony Narodowej'],
    correctIndex: 2,
    explanation: 'Komendanta Głównego SG powołuje i odwołuje Prezes Rady Ministrów na wniosek ministra właściwego do spraw wewnętrznych.',
    source: 'Art. 3 Ustawy o SG',
  },
  {
    id: 'q-sgf-6',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Jaki warunek obywatelstwa musi spełnić kandydat do służby w Straży Granicznej?',
    options: [
      'Obywatelstwo dowolnego państwa UE',
      'Obywatelstwo polskie (dopuszcza się podwójne)',
      'Wyłącznie obywatelstwo polskie',
      'Stały pobyt w Polsce przez minimum 5 lat',
    ],
    correctIndex: 2,
    explanation: 'Służbę w Straży Granicznej może pełnić wyłącznie osoba posiadająca wyłącznie obywatelstwo polskie.',
    source: 'Art. 31 Ustawy o SG',
  },
  {
    id: 'q-sgf-7',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'W których miastach znajdują się główne ośrodki szkolenia SG?',
    options: [
      'Szczytno, Legionowo, Katowice',
      'Koszalin (COSSG), Kętrzyn (CSSG), Lubań (OSSG)',
      'Warszawa, Gdańsk, Białystok',
      'Słupsk, Piła, Wrocław',
    ],
    correctIndex: 1,
    explanation: 'COSSG w Koszalinie, CSSG w Kętrzynie oraz OSSG w Lubaniu (dodatkowo Wyższa Szkoła Straży Granicznej w Koszalinie).',
    source: 'Struktura SG',
  },
  {
    id: 'q-sgf-8',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Gdzie znajduje się siedziba Komendy Nadwiślańskiego Oddziału Straży Granicznej (NwOSG)?',
    options: ['Radom', 'Warszawa (ul. Komitetu Obrony Robotników 23)', 'Łódź', 'Bydgoszcz'],
    correctIndex: 1,
    explanation: 'Komenda NwOSG mieści się w Warszawie przy ul. Komitetu Obrony Robotników 23 (02-148 Warszawa).',
    source: 'NwOSG',
  },
  {
    id: 'q-sgf-9',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Gdzie znajduje się siedziba Morskiego Oddziału SG (MOSG) oraz Podlaskiego Oddziału SG (POSG)?',
    options: [
      'Gdynia i Suwałki',
      'Gdańsk i Białystok',
      'Szczecin i Łomża',
      'Elbląg i Augustów',
    ],
    correctIndex: 1,
    explanation: 'MOSG: ul. Oliwska 35, Gdańsk. POSG: ul. gen. Józefa Bema 100, Białystok.',
    source: 'MOSG / POSG',
  },
  {
    id: 'q-sgf-10',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Który korpus stopni SG obejmuje stopnie: kapral, plutonowy, sierżant, starszy sierżant, sierżant sztabowy?',
    options: ['Korpus szeregowych', 'Korpus podoficerów', 'Korpus chorążych', 'Korpus oficerów'],
    correctIndex: 1,
    explanation: 'W SG występują 4 korpusy: szeregowych, podoficerów (kpr., plut., sierż., st. sierż., sierż. szt.), chorążych (mł. chor., chor., st. chor., st. chor. szt.) oraz oficerów.',
    source: 'Ustawa o SG',
  },
  {
    id: 'q-sgf-11',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Które z poniższych zadań NIE należy do ustawowych zadań Straży Granicznej?',
    options: [
      'Ochrona granicy państwowej na lądzie i na morzu',
      'Kontrola ruchu granicznego',
      'Orzekanie o karze pozbawienia wolności wobec przemytników',
      'Zapobieganie i przeciwdziałanie nielegalnej migracji',
    ],
    correctIndex: 2,
    explanation: 'Wymierzanie kar pozbawienia wolności należy wyłącznie do niezawisłych sądów.',
    source: 'Art. 1 Ustawy o SG',
  },
  {
    id: 'q-sgf-12',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Ile lat trwa co do zasady służba przygotowawcza w Straży Granicznej przed mianowaniem na stałe?',
    options: ['1 rok', '2 lata', '3 lata', '5 lat'],
    correctIndex: 2,
    explanation: 'Zgodnie z ustawą o SG służba przygotowawcza trwa co do zasady 3 lata (z wyjątkami określonymi w ustawie).',
    source: 'Ustawa o SG',
  },
  {
    id: 'q-sgf-13',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Jaką nazwę nosi agencja Unii Europejskiej ds. Straży Granicznej i Przybrzeżnej z siedzibą w Warszawie?',
    options: ['Europol', 'Frontex', 'Eurojust', 'Interpol'],
    correctIndex: 1,
    explanation: 'Frontex (Europejska Agencja Straży Granicznej i Przybrzeżnej) ma siedzibę główną w Warszawie.',
    source: 'Instytucje UE',
  },
  {
    id: 'q-sgf-14',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Która z poniższych prób NIE wchodzi w skład testu sprawności fizycznej dla kandydata do SG?',
    options: ['Skok w dal z miejsca obunóż', 'Bieg po kopercie', 'Rzut piłką lekarską 3 kg', 'Skłon tułowia w przód (3 s)'],
    correctIndex: 2,
    explanation: 'Rzut piłką lekarską 3 kg to próba testu sprawnościowego do Policji. Test SG to: pompki, koperta, skok w dal, skrętoskłony (60 s), skłon w przód (3 s), bieg 1000 m/600 m.',
    source: 'Rozporządzenie MSWiA (TSF SG)',
  },
  {
    id: 'q-sgf-15',
    formation: 'sg',
    category: 'sg_formacja',
    question: 'Jaki jest minimalny próg zaliczenia testu wiedzy w rekrutacji do Straży Granicznej?',
    options: ['5 pkt na 10', '6 pkt na 10', '7 pkt na 10', '8 pkt na 10'],
    correctIndex: 1,
    explanation: 'Test wiedzy SG składa się z 10 pytań zamkniętych (15 minut). Aby go zaliczyć, trzeba zdobyć minimum 6 punktów.',
    source: 'Rozporządzenie MSWiA',
  },

  // ================= SG: AKTUALIA, UE, NATO, GRANICE =================
  {
    id: 'q-sga-1',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Z iloma państwami graniczy Polska na lądzie?',
    options: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: 'Polska graniczy na lądzie z 7 państwami: Niemcami, Czechami, Słowacją, Ukrainą, Białorusią, Litwą i Rosją (obwód królewiecki).',
    source: 'Geografia Polski',
  },
  {
    id: 'q-sga-2',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Które granice Polski stanowią zewnętrzną granicę lądową Unii Europejskiej?',
    options: [
      'Z Niemcami, Czechami i Słowacją',
      'Z Ukrainą, Białorusią i Rosją',
      'Z Litwą, Białorusią i Ukrainą',
      'Wyłącznie z Białorusią i Rosją',
    ],
    correctIndex: 1,
    explanation: 'Ukraina, Białoruś i Rosja nie należą do UE — te odcinki są zewnętrzną granicą UE i strefy Schengen.',
    source: 'UE / Schengen',
  },
  {
    id: 'q-sga-3',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'W którym roku Polska przystąpiła do NATO, a w którym do Unii Europejskiej?',
    options: ['NATO 1997, UE 2004', 'NATO 1999, UE 2004', 'NATO 1999, UE 2007', 'NATO 2004, UE 2007'],
    correctIndex: 1,
    explanation: 'Polska wstąpiła do NATO 12 marca 1999 r., do UE 1 maja 2004 r., a do strefy Schengen 21 grudnia 2007 r.',
    source: 'Historia najnowsza Polski',
  },
  {
    id: 'q-sga-4',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Kiedy Polska przystąpiła do strefy Schengen (zniesienie kontroli na granicach lądowych)?',
    options: ['1 maja 2004 r.', '21 grudnia 2007 r.', '1 stycznia 2010 r.', '30 marca 2008 r.'],
    correctIndex: 1,
    explanation: 'Na granicach lądowych i morskich od 21 grudnia 2007 r. (na lotniskach od 30 marca 2008 r.).',
    source: 'Strefa Schengen',
  },
  {
    id: 'q-sga-5',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Z którym sąsiadem Polska ma najdłuższą granicę lądową?',
    options: ['Z Niemcami', 'Z Ukrainą', 'Z Czechami', 'Ze Słowacją'],
    correctIndex: 2,
    explanation: 'Najdłuższa granica lądowa Polski to granica z Czechami (~796 km), potem Słowacja (~541 km), Ukraina (~535 km) i Niemcy (~467 km).',
    source: 'GUS / Granice RP',
  },
  {
    id: 'q-sga-6',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Co oznacza skrót SIS w systemach ochrony granic i bezpieczeństwa UE?',
    options: [
      'System Identyfikacji Służbowej',
      'System Informacyjny Schengen',
      'Straż Informacyjna Strefy',
      'System Interwencji Szybkiej',
    ],
    correctIndex: 1,
    explanation: 'SIS (Schengen Information System) to największa w Europie baza wymiany informacji m.in. o osobach poszukiwanych, zaginionych i objętych zakazem wjazdu.',
    source: 'Prawo UE / Schengen',
  },
  {
    id: 'q-sga-7',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Które z poniższych państw dołączyło do NATO w 2024 roku?',
    options: ['Finlandia', 'Szwecja', 'Norwegia', 'Ukraina'],
    correctIndex: 1,
    explanation: 'Finlandia przystąpiła do NATO w kwietniu 2023 r., a Szwecja w marcu 2024 r. (32. państwo członkowskie).',
    source: 'NATO',
  },
  {
    id: 'q-sga-8',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Ile wynosi podstawowa długość linii brzegowej / wód terytorialnych Polski mierzona od linii podstawowej na morzu?',
    options: ['6 mil morskich', '12 mil morskich', '24 mile morskie', '50 mil morskich'],
    correctIndex: 1,
    explanation: 'Zgodnie z prawem morza (UNCLOS) i polskimi przepisami, morze terytorialne Polski ma szerokość 12 mil morskich (~22,2 km).',
    source: 'Ustawa o obszarach morskich RP',
  },
  {
    id: 'q-sga-9',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Która instytucja UE pełni funkcję parlamentarną i wybierana jest w wyborach bezpośrednich co 5 lat?',
    options: ['Rada Europejska', 'Komisja Europejska', 'Parlament Europejski', 'Trybunał Sprawiedliwości UE'],
    correctIndex: 2,
    explanation: 'Parlament Europejski jest jedyną instytucją UE wybieraną bezpośrednio przez obywateli państw członkowskich.',
    source: 'Instytucje UE',
  },
  {
    id: 'q-sga-10',
    formation: 'sg',
    category: 'sg_aktualia',
    question: 'Jaka waluta jest prawnym środkiem płatniczym w Rzeczypospolitej Polskiej?',
    options: [
      'Polska używa waluty PLN (złoty)',
      'Polska używa waluty EUR (euro)',
      'Polska używa waluty USD',
      'Polska należy do strefy euro od 2004 r.',
    ],
    correctIndex: 0,
    explanation: 'Polska pozostaje poza strefą euro; prawnym środkiem płatniczym RP jest złoty (PLN). (Własne bieżące pytania z 2027 r. możesz dopisywać w zakładce „Własne pytania”).',
    source: 'Finanse publiczne RP',
  },

  // ================= POLICJA: USTAWA, STRUKTURA, STOPNIE =================
  {
    id: 'q-pu-1',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Kiedy obchodzone jest Święto Policji?',
    options: ['16 maja', '24 lipca', '15 sierpnia', '4 maja'],
    correctIndex: 1,
    explanation: 'Święto Policji przypada 24 lipca — w rocznicę powołania Policji Państwowej w 1919 r.',
    source: 'Ustawa o Policji',
  },
  {
    id: 'q-pu-2',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Kto jest centralnym organem administracji rządowej właściwym w sprawach ochrony bezpieczeństwa ludzi oraz utrzymania bezpieczeństwa i porządku publicznego?',
    options: ['Komendant Stołeczny Policji', 'Komendant Główny Policji', 'Prokurator Generalny', 'Minister Sprawiedliwości'],
    correctIndex: 1,
    explanation: 'Komendant Główny Policji podlega ministrowi właściwemu do spraw wewnętrznych i jest przełożonym wszystkich funkcjonariuszy Policji.',
    source: 'Art. 5 Ustawy o Policji',
  },
  {
    id: 'q-pu-3',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Jaki jest najniższy stopień policyjny?',
    options: ['Szeregowy', 'Posterunkowy', 'Sierżant', 'Aspirant'],
    correctIndex: 1,
    explanation: 'Korpus szeregowych Policji tworzą posterunkowy i starszy posterunkowy.',
    source: 'Art. 47 Ustawy o Policji',
  },
  {
    id: 'q-pu-4',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Który korpus stopni policyjnych obejmuje: młodszego aspiranta, aspiranta, starszego aspiranta i aspiranta sztabowego?',
    options: ['Korpus podoficerów', 'Korpus aspirantów', 'Korpus oficerów młodszych', 'Korpus oficerów starszych'],
    correctIndex: 1,
    explanation: 'Korpusy Policji: szeregowych, podoficerów, aspirantów, oficerów młodszych (podkomisarz, komisarz, nadkomisarz), oficerów starszych i generałów.',
    source: 'Art. 47 Ustawy o Policji',
  },
  {
    id: 'q-pu-5',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Ile wynosi czas trwania testu wiedzy w postępowaniu kwalifikacyjnym do Policji i ile zawiera pytań?',
    options: ['10 pytań / 15 minut', '20 pytań / 30 minut', '40 pytań / 40 minut', '50 pytań / 60 minut'],
    correctIndex: 2,
    explanation: 'Test wiedzy do Policji składa się z 40 pytań zamkniętych (jedna poprawna odpowiedź), trwa 40 minut i daje 0–40 pkt bez progu odrzucającego.',
    source: 'Rozporządzenie MSWiA (Policja)',
  },
  {
    id: 'q-pu-6',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Jaki minimalny wynik punktowy należy uzyskać, aby zdać nowy test sprawności fizycznej do Policji (Dz.U. 2025 poz. 248)?',
    options: ['15 / 30 pkt', '24 / 60 pkt', '32 / 60 pkt oraz zaliczyć każdą z 4 prób', '40 / 60 pkt'],
    correctIndex: 2,
    explanation: 'Należy zdobyć co najmniej 32 pkt z 60 oraz nie otrzymać 0 pkt z żadnej z 4 prób (rzut piłką, brzuszki 30 s, koperta, wahadłowy 90 s).',
    source: 'Dz.U. 2025 poz. 248',
  },
  {
    id: 'q-pu-7',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Po jakim czasie od niezaliczonego testu sprawnościowego w Policji kandydat może ponownie przystąpić do testu?',
    options: ['7 dni', '14 dni', '30 dni', '90 dni'],
    correctIndex: 1,
    explanation: 'Ponowne podejście do testu sprawności fizycznej jest możliwe po upływie 14 dni.',
    source: 'Postępowanie kwalifikacyjne Policja',
  },
  {
    id: 'q-pu-8',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Gdzie mieści się Wydział Doboru Komendy Stołecznej Policji (KSP)?',
    options: [
      'ul. Domaniewska 17',
      'Al. Jana Pawła II 27 (budynek Atrium Centrum), Warszawa',
      'ul. Puławska 148/150',
      'ul. Mostowa 2',
    ],
    correctIndex: 1,
    explanation: 'Wydział Doboru KSP przyjmuje w budynku Atrium Centrum przy Al. Jana Pawła II 27 w Warszawie (tel. 47 72 324 56).',
    source: 'KSP',
  },
  {
    id: 'q-pu-9',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Jaką nazwę nosi uczelnia policyjna w Szczytnie publikująca oficjalną bazę pytań do testu wiedzy?',
    options: [
      'Szkoła Policji w Pile',
      'Centrum Szkolenia Policji w Legionowie',
      'Akademia Policji w Szczytnie',
      'Wyższa Szkoła Bezpieczeństwa',
    ],
    correctIndex: 2,
    explanation: 'Akademia Policji w Szczytnie (dawniej WSPol) opracowuje i publikuje bazę pytań testu wiedzy do Policji.',
    source: 'Policja',
  },
  {
    id: 'q-pu-10',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Czy Komendant Stołeczny Policji podlega bezpośrednio Komendantowi Wojewódzkiemu Policji z siedzibą w Radomiu?',
    options: [
      'Tak, KSP jest częścią KWP Radom',
      'Nie, KSP działa na prawach komendy wojewódzkiej i podlega KGP',
      'Tak, ale tylko w sprawach drogówki',
      'Podlega bezpośrednio Prezydentowi m.st. Warszawy',
    ],
    correctIndex: 1,
    explanation: 'Komendant Stołeczny Policji obejmuje obszar m.st. Warszawy i powiatów okołowarszawskich i podlega bezpośrednio Komendantowi Głównemu Policji.',
    source: 'Art. 6 Ustawy o Policji',
  },
  {
    id: 'q-pu-11',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Co oznacza prawo zatrzymania osoby przez policjanta bez nakazu sądu?',
    options: [
      'Policjant może zatrzymać każdego w dowolnym celu na 7 dni',
      'Może zatrzymać osobę stwarzającą w sposób oczywisty bezpośrednie zagrożenie dla życia, zdrowia lub mienia (art. 15)',
      'Wymaga zgody burmistrza',
      'Dotyczy wyłącznie obcokrajowców',
    ],
    correctIndex: 1,
    explanation: 'Policjant może zatrzymać osobę m.in. w trybie art. 15 ustawy o Policji lub art. 244 KPK, gdy istnieją ustawowe przesłanki.',
    source: 'Art. 15 Ustawy o Policji',
  },
  {
    id: 'q-pu-12',
    formation: 'policja',
    category: 'pol_ustawa',
    question: 'Która z poniższych relacji między stopniami policyjnymi jest prawdziwa?',
    options: [
      'Nadkomisarz jest wyższy od podinspektora',
      'Starszy sierżant jest niższy od sierżanta',
      'Nadkomisarz jest wyższy od komisarza',
      'Aspirant jest wyższy od podkomisarza',
    ],
    correctIndex: 2,
    explanation: 'Kolejność w korpusie oficerów młodszych: podkomisarz → komisarz → nadkomisarz. Wyżej są oficerowie starsi: podinspektor → mł. inspektor → inspektor.',
    source: 'Art. 47 Ustawy o Policji',
  },

  // ================= POLICJA: KK, KPK, KW =================
  {
    id: 'q-pp-1',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Od ukończenia ilu lat co do zasady ponosi się odpowiedzialność karną w Polsce (Kodeks karny)?',
    options: ['15 lat', '16 lat', '17 lat', '18 lat'],
    correctIndex: 2,
    explanation: 'Co do zasady odpowiada karnie osoba, która ukończyła 17 lat (z wyjątkami określonymi w art. 10 § 2 KK dla najcięższych zbrodni od 15 lat).',
    source: 'Art. 10 KK',
  },
  {
    id: 'q-pp-2',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Czym różni się zbrodnia od występku w Kodeksie karnym?',
    options: [
      'Zbrodnia to czyn zagrożony karą pozbawienia wolności na czas nie krótszy od lat 3 (lub surowszą)',
      'Zbrodnia dotyczy wyłącznie mienia powyżej 100 000 zł',
      'Występek można popełnić tylko nieumyślnie',
      'Nie ma żadnej różnicy prawnej',
    ],
    correctIndex: 0,
    explanation: 'Zbrodnię można popełnić tylko umyślnie i jest zagrożona karą od 3 lat pozbawienia wolności wzwyż. Występek to czyn zagrożony grzywną, ograniczeniem lub pozbawieniem wolności powyżej miesiąca.',
    source: 'Art. 7 KK',
  },
  {
    id: 'q-pp-3',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Jaka jest granica „czynu przepołowionego” (kradzieży) oddzielająca wykroczenie od przestępstwa?',
    options: ['250 zł', '500 zł', '800 zł', '1000 zł'],
    correctIndex: 2,
    explanation: 'Po nowelizacji z 2023 r. kradzież cudzej rzeczy o wartości do 800 zł jest co do zasady wykroczeniem (art. 119 KW), a powyżej 800 zł — przestępstwem.',
    source: 'Art. 119 KW',
  },
  {
    id: 'q-pp-4',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'W jakim maksymalnym terminie policjant powinien przekazać zatrzymanego na podstawie art. 244 KPK, jeśli nie zwalnia go wcześniej?',
    options: ['12 h', '24 h', '48 h', '72 h'],
    correctIndex: 2,
    explanation: 'Zatrzymanego należy zwolnić, gdy ustanie przyczyna zatrzymania, lub przekazać w ciągu 48 h do dyspozycji sądu z wnioskiem o tymczasowe aresztowanie.',
    source: 'Art. 248 KPK',
  },
  {
    id: 'q-pp-5',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Czym jest obrona konieczna w świetle art. 25 Kodeksu karnego?',
    options: [
      'Odwetem po zakończonym ataku',
      'Odparciem bezpośredniego, bezprawnego zamachu na jakiekolwiek dobro chronione prawem',
      'Użyciem siły wyłącznie w obronie własnego mieszkania',
      'Zatrzymaniem sprawcy wyłącznie przez policjanta',
    ],
    correctIndex: 1,
    explanation: 'Nie popełnia przestępstwa, kto w obronie koniecznej odpiera bezpośredni, bezprawny zamach na jakiekolwiek dobro chronione prawem.',
    source: 'Art. 25 KK',
  },
  {
    id: 'q-pp-6',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Który czyn stanowi stan nietrzeźwości w świetle Kodeksu karnego (prowadzenie pojazdu)?',
    options: [
      'Od 0,2 do 0,5 promila alkoholu we krwi',
      'Powyżej 0,5 promila alkoholu we krwi (lub 0,25 mg/dm³ w wydychanym powietrzu)',
      'Od 0,1 promila alkoholu we krwi',
      'Wyłącznie powyżej 1,0 promila',
    ],
    correctIndex: 1,
    explanation: '0,2–0,5‰ = stan po użyciu alkoholu (wykroczenie). Powyżej 0,5‰ = stan nietrzeźwości (przestępstwo z art. 178a KK).',
    source: 'Art. 115 § 16 KK',
  },
  {
    id: 'q-pp-7',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Co przysługuje osobie ukaranej mandatem karnym, jeśli nie zgadza się z oceną policjanta?',
    options: [
      'Musi go przyjąć i nie ma prawa do sądu',
      'Może odmówić przyjęcia mandatu — wtedy kierowany jest wniosek o ukaranie do sądu',
      'Może odwołać się do Komendanta Głównego Policji',
      'Może zażądać obniżenia mandatu o połowę',
    ],
    correctIndex: 1,
    explanation: 'Sprawca wykroczenia ma prawo odmówić przyjęcia mandatu karnego. Policjant sporządza wówczas wniosek o ukaranie do sądu rejonowego.',
    source: 'KPOW',
  },
  {
    id: 'q-pp-8',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Który rodzaj postępowania przygotowawczego jest mniej sformalizowany i prowadzony przez Policję w prostszych sprawach?',
    options: ['Śledztwo', 'Dochodzenie', 'Rozprawa główna', 'Postępowanie egzekucyjne'],
    correctIndex: 1,
    explanation: 'Dochodzenie prowadzi się w sprawach mniejszej wagi (co do zasady do 2 miesięcy), a śledztwo w najpoważniejszych (zbrodnie itp.).',
    source: 'KPK',
  },
  {
    id: 'q-pp-9',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Kto co do zasady jest oskarżycielem publicznym przed sądem w sprawach o przestępstwa?',
    options: ['Sędzia', 'Prokurator', 'Policjant drogówki', 'Adwokat'],
    correctIndex: 1,
    explanation: 'Oskarżycielem publicznym przed wszystkimi sądami jest prokurator (Policja może być oskarżycielem publicznym w sprawach o wykroczenia).',
    source: 'Art. 45 KPK',
  },
  {
    id: 'q-pp-10',
    formation: 'policja',
    category: 'pol_prawo',
    question: 'Kiedy przedawnia się karalność wykroczenia, jeśli nie wszczęto postępowania w ciągu roku od jego popełnienia?',
    options: ['Po 6 miesiącach', 'Po 1 roku', 'Po 2 latach', 'Po 5 latach'],
    correctIndex: 1,
    explanation: 'Karalność wykroczenia ustaje, jeżeli od czasu jego popełnienia upłynął rok; jeżeli w tym okresie wszczęto postępowanie, ustaje z upływem 2 lat od zakończenia tego okresu.',
    source: 'Art. 45 KW',
  },

  // ================= POLICJA: PRAWO O RUCHU DROGOWYM =================
  {
    id: 'q-prd-1',
    formation: 'policja',
    category: 'pol_prd',
    question: 'Jaka jest dopuszczalna prędkość samochodu osobowego w obszarze zabudowanym w Polsce (niezależnie od pory dnia)?',
    options: ['40 km/h', '50 km/h', '60 km/h w nocy, 50 km/h w dzień', '70 km/h'],
    correctIndex: 1,
    explanation: 'Od czerwca 2021 r. limit prędkości w obszarze zabudowanym wynosi 50 km/h przez całą dobę (o ile znaki nie stanowią inaczej).',
    source: 'Art. 20 PRD',
  },
  {
    id: 'q-prd-2',
    formation: 'policja',
    category: 'pol_prd',
    question: 'O ile km/h trzeba przekroczyć prędkość w obszarze zabudowanym, aby policjant zatrzymał prawo jazdy na 3 miesiące?',
    options: ['O ponad 30 km/h', 'O ponad 40 km/h', 'O ponad 50 km/h', 'O ponad 70 km/h'],
    correctIndex: 2,
    explanation: 'Przekroczenie dopuszczalnej prędkości w obszarze zabudowanym o więcej niż 50 km/h skutkuje zatrzymaniem prawa jazdy na 3 miesiące.',
    source: 'Prawo o ruchu drogowym',
  },
  {
    id: 'q-prd-3',
    formation: 'policja',
    category: 'pol_prd',
    question: 'Jaka jest dopuszczalna prędkość samochodu osobowego na autostradzie w Polsce?',
    options: ['120 km/h', '130 km/h', '140 km/h', '150 km/h'],
    correctIndex: 2,
    explanation: 'Autostrada: 140 km/h, droga ekspresowa dwujezdniowa: 120 km/h, jednojezdniowa: 100 km/h, poza zabudowanym jednojezdniowa: 90 km/h.',
    source: 'Art. 20 PRD',
  },
  {
    id: 'q-prd-4',
    formation: 'policja',
    category: 'pol_prd',
    question: 'W jakim wieku pieszemu przysługuje pierwszeństwo przed pojazdem?',
    options: [
      'Wyłącznie gdy już znajduje się na pasach',
      'Już gdy wchodzi na przejście dla pieszych (nie dotyczy tramwaju)',
      'Wyłącznie osobom starszym i dzieciom',
      'Tylko w nocy',
    ],
    correctIndex: 1,
    explanation: 'Kierujący zbliżający się do przejścia musi ustąpić pierwszeństwa pieszemu znajdującemu się na przejściu oraz wchodzącemu na nie (wyjątek: tramwaj).',
    source: 'Art. 26 PRD',
  },
  {
    id: 'q-prd-5',
    formation: 'policja',
    category: 'pol_prd',
    question: 'Ile wynosi dopuszczalna prędkość w strefie zamieszkania?',
    options: ['10 km/h', '20 km/h', '30 km/h', '40 km/h'],
    correctIndex: 1,
    explanation: 'W strefie zamieszkania obowiązuje limit 20 km/h, a pieszy ma pierwszeństwo przed pojazdem na całej szerokości drogi.',
    source: 'Art. 20 PRD',
  },
  {
    id: 'q-prd-6',
    formation: 'policja',
    category: 'pol_prd',
    question: 'Które światło na sygnalizatorze ogólnym nakazuje bezwzględne zatrzymanie się przed sygnalizatorem (chyba że hamowanie zagraża bezpieczeństwu)?',
    options: ['Zielone', 'Żółte', 'Zielona strzałka warunkowa', 'Pulsujące żółte'],
    correctIndex: 1,
    explanation: 'Sygnał żółty oznacza zakaz wjazdu za sygnalizator, chyba że pojazd w momencie zapalenia jest tak blisko, że nie może się zatrzymać bez gwałtownego hamowania.',
    source: 'Rozporządzenie w sprawie znaków i sygnałów',
  },
  {
    id: 'q-prd-7',
    formation: 'policja',
    category: 'pol_prd',
    question: 'W jakiej odległości od przejścia dla pieszych zabronione jest zatrzymywanie pojazdu (przed przejściem)?',
    options: ['5 m', '10 m', '15 m', '20 m'],
    correctIndex: 1,
    explanation: 'Zabrania się zatrzymywania w odległości mniejszej niż 10 m przed przejściem dla pieszych (oraz za nim na drodze dwukierunkowej o 2 pasach ruchu).',
    source: 'Art. 49 PRD',
  },
  {
    id: 'q-prd-8',
    formation: 'policja',
    category: 'pol_prd',
    question: 'Kierujący rowerem może korzystać z chodnika (drogi dla pieszych), gdy m.in.:',
    options: [
      'Zawsze, jeśli jedzie powoli',
      'Opiekuje się osobą do lat 10 kierującą rowerem lub warunki pogodowe zagrażają bezpieczeństwu (lub chodnik ≥2 m przy drodze >50 km/h)',
      'Wyłącznie w weekendy',
      'Nigdy — to zawsze wykroczenie',
    ],
    correctIndex: 1,
    explanation: 'Art. 33 ust. 5 PRD dopuszcza jazdę rowerem po chodniku w trzech ściśle określonych sytuacjach (opieka nad dzieckiem ≤10 lat, szer. ≥2 m przy braku DDR i limicie >50 km/h, złe warunki pogodowe).',
    source: 'Art. 33 PRD',
  },
];

function normalizeQuestionText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\s\u00a0]+/g, ' ')
    .replace(/[?.:]+$/g, '');
}

function normalizeOptionsKey(options: readonly string[]): string {
  return options.map(normalizeQuestionText).sort().join('||');
}

function dedupeAgainstStarter(
  starter: QuizQuestion[],
  bank: QuizQuestion[]
): QuizQuestion[] {
  const seenIds = new Set<string>();
  const starterTexts = new Set<string>();
  const seenPairKeys = new Set<string>();

  for (const q of starter) {
    seenIds.add(q.id);
    const qNorm = normalizeQuestionText(q.question);
    starterTexts.add(qNorm);
    seenPairKeys.add(`${qNorm}###${normalizeOptionsKey(q.options)}`);
  }

  const kept: QuizQuestion[] = [];
  for (const q of bank) {
    const qNorm = normalizeQuestionText(q.question);
    const pairKey = `${qNorm}###${normalizeOptionsKey(q.options)}`;
    if (seenIds.has(q.id) || starterTexts.has(qNorm) || seenPairKeys.has(pairKey)) {
      continue;
    }
    seenIds.add(q.id);
    seenPairKeys.add(pairKey);
    kept.push(q);
  }
  return kept;
}

let sgOfficialCache: QuizQuestion[] | null = null;
let polOfficialCache: QuizQuestion[] | null = null;
let sgOfficialPromise: Promise<QuizQuestion[]> | null = null;
let polOfficialPromise: Promise<QuizQuestion[]> | null = null;

export async function loadSgOfficialQuestions(): Promise<QuizQuestion[]> {
  if (sgOfficialCache) return sgOfficialCache;
  if (!sgOfficialPromise) {
    sgOfficialPromise = import('./sgOfficialQuestions').then((mod) => {
      sgOfficialCache = dedupeAgainstStarter(STARTER_QUESTIONS, mod.SG_OFFICIAL_QUESTIONS);
      return sgOfficialCache;
    });
  }
  return sgOfficialPromise;
}

export async function loadPolicjaOfficialQuestions(): Promise<QuizQuestion[]> {
  if (polOfficialCache) return polOfficialCache;
  if (!polOfficialPromise) {
    polOfficialPromise = import('./policjaBank').then((mod) => {
      polOfficialCache = dedupeAgainstStarter(STARTER_QUESTIONS, mod.POLICJA_OFFICIAL_QUESTIONS);
      return polOfficialCache;
    });
  }
  return polOfficialPromise;
}

export const STARTER_COUNT = STARTER_QUESTIONS.length;
export const OFFICIAL_SG_RAW_COUNT = 200;
export const OFFICIAL_SG_COUNT = 198;
export const OFFICIAL_POL_COUNT = 216;
export const TOTAL_DEFAULT_COUNT = STARTER_COUNT + OFFICIAL_SG_COUNT + OFFICIAL_POL_COUNT;
export const DEFAULT_QUESTIONS: QuizQuestion[] = STARTER_QUESTIONS;
