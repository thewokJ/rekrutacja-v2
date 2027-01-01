import { law, sources, offer, info, type City, type Question } from './model';
const bank: Question[] = [];
function section(key: string, topic: string, source: string, rows: string) {
  rows
    .trim()
    .split('\n')
    .forEach((line, i) => {
      const [prompt, correct, alt, why] = line.trim().split('|');
      bank.push({
        id: key + '-' + i,
        topic,
        prompt,
        correct,
        wrong: [alt],
        why,
        source,
      });
    });
}
const sm = law('2021/1763');
section(
  'org',
  'Organizacja straży',
  sm,
  `
Kto może utworzyć straż gminną?|Rada gminy|Starosta|Art. 2 powierza tę decyzję organowi stanowiącemu gminy.
Czy każda gmina musi mieć straż?|Nie|Tak|Art. 1 pozwala ją utworzyć, ale tego nie nakazuje.
Jaką społeczność obsługuje straż?|Lokalną|Wyłącznie turystów|Art. 1 podkreśla służebną rolę wobec wspólnoty lokalnej.
Kogo zawiadamia się o utworzeniu straży?|Wojewodę|Marszałka województwa|Art. 2 odróżnia zawiadomienie wojewody od opinii Policji.
Ile dni czeka rada przy braku opinii Policji o utworzeniu straży?|14|30|Art. 2 liczy termin od przedstawienia wniosku.
Kiedy używa się nazwy „straż miejska”?|Gdy gminą kieruje burmistrz lub prezydent miasta|Po przekroczeniu 50 tys. mieszkańców|Art. 2 wiąże nazwę z organem wykonawczym.
Czy sąsiednie gminy z jednego województwa mogą utworzyć wspólną straż?|Tak|Nie|Art. 3 przewiduje porozumienie między gminami.
Kto rozwiązuje straż?|Rada gminy|Komendant straży|Art. 4 wymaga także zasięgnięcia opinii właściwego komendanta Policji.
Który budżet pokrywa koszty straży?|Gminy|Województwa|Art. 5 określa źródło finansowania.
Czy straż może działać wewnątrz urzędu miasta?|Tak|Nie|Art. 6 dopuszcza taką organizację decyzją rady.
`,
);
section(
  'structure',
  'Kierownictwo i nadzór',
  sm,
  `
Kto bezpośrednio kieruje strażą?|Komendant|Przewodniczący rady|Art. 7 oddziela kierowanie od nadzoru.
Jak zatrudnia się komendanta?|Na umowę o pracę|Przez wybory powszechne|Art. 7 reguluje podstawę zatrudnienia.
Kto zatrudnia komendanta w mieście z prezydentem?|Prezydent miasta|Wojewoda|Art. 7 wymaga uprzedniego zasięgnięcia opinii Policji.
Czy komendant podlega służbowo burmistrzowi w gminie z burmistrzem?|Tak|Nie|Art. 7 wskazuje organ wykonawczy gminy.
Kto nadaje regulamin straży umiejscowionej w urzędzie miasta z prezydentem?|Prezydent|Starosta|To szczególny przypadek z art. 6 ust. 2.
Kto nadaje regulamin straży poza strukturą urzędu?|Rada gminy|Policja|Art. 8 dotyczy samodzielnej jednostki.
Które stanowisko strażnicze rozpoczyna wykaz ustawowy?|Aplikant|Aspirant|Art. 8a wymienia stanowiska od aplikanta.
Co następuje w wykazie bezpośrednio po aplikancie?|Młodszy strażnik|Inspektor|Art. 8a podaje kolejność, bez gwarancji awansu.
Czy starszy specjalista jest stanowiskiem strażniczym?|Tak|Nie|Wymienia go art. 8a pkt 7.
Kto sprawuje ogólny nadzór nad strażą miejską w Łomży?|Prezydent miasta|Marszałek|Art. 9 rozdziela nadzór ogólny i specjalistyczny.
`,
);
section(
  'entry',
  'Wymagania',
  sm,
  `
Kto spełnia warunek wieku strażnika?|Osoba po 21. urodzinach|Osoba po 18., przed 21. urodzinami|Art. 24 wymaga ukończonych 21 lat.
Czy samo obywatelstwo innego kraju UE wystarczy?|Nie|Tak|Art. 24 wymaga obywatelstwa polskiego.
Jakie prawa publiczne musi mieć strażnik?|Pełne|Wystarczą ograniczone|Art. 24 wymaga korzystania z pełni praw publicznych.
Czy wykształcenie średnie branżowe spełnia ustawowe minimum?|Tak|Nie|Art. 24 dopuszcza je obok średniego.
Czy ukończenie studiów jest obowiązkowe dla każdego aplikanta?|Nie|Tak|Minimalne wykształcenie określa art. 24.
Jaka opinia jest wymagana?|Nienaganna|Dowolna|To odrębna przesłanka z art. 24.
Czy sama sprawność fizyczna wystarczy w zakresie sprawności?|Nie|Tak|Art. 24 wymaga też sprawności psychicznej.
Czy prawomocne skazanie za umyślne przestępstwo ścigane publicznie jest przeszkodą?|Tak|Nie|Art. 24 wymienia ten rodzaj skazania.
Czy ustawowy wymóg wojskowy oznacza konieczność odbycia czynnej służby?|Nie|Tak|Chodzi o uregulowany stosunek do służby wojskowej.
Jakie badania obowiązują kandydata?|Lekarskie i psychologiczne|Wyłącznie okulistyczne|Art. 24a obejmuje też osoby ubiegające się o zatrudnienie.
`,
);
section(
  'work',
  'Zatrudnienie',
  sm,
  `
Jaki jest co do zasady maksymalny okres pierwszej umowy strażnika?|12 miesięcy|24 miesiące|Art. 25 przewiduje umowę na czas określony.
Co odbywa początkujący strażnik w ramach pierwszej umowy?|Szkolenie podstawowe|Aplikację sędziowską|Art. 25 wiąże szkolenie z zatrudnieniem.
Czym kończy się szkolenie podstawowe?|Egzaminem|Samym potwierdzeniem obecności|Art. 25 wymaga egzaminu przed komisją.
Kto powołuje komisję egzaminacyjną po szkoleniu?|Właściwy komendant wojewódzki lub stołeczny Policji|Przewodniczący rady miasta|Art. 25 określa właściwość terytorialną.
Kiedy składa się ślubowanie?|W dniu zatrudnienia|Po roku pracy|Termin wskazuje art. 26.
Jaką formę ma ślubowanie?|Pisemną|Wyłącznie ustną|Art. 26 ustala także jego treść.
Czy ślubowanie obejmuje dbałość o etykę?|Tak|Nie|Obejmuje również dobre imię służby.
Przeciętna norma pracy w tygodniu wynosi…|40 godzin|48 godzin bez nadgodzin|Art. 29a rozróżnia normę i limit z nadgodzinami.
Jaki okres rozliczeniowy wskazuje art. 29a?|4 miesiące|12 miesięcy|Normy tygodniowe rozlicza się przeciętnie w tym okresie.
Ile wynosi przeciętny limit tygodniowy z nadgodzinami w zwykłych warunkach?|48 godzin|60 godzin|Art. 29a przewiduje wyjątki dla szczególnych zagrożeń.
`,
);
section(
  'ethic',
  'Etyka i obowiązki',
  sm,
  `
Ile godzin odpoczynku dobowego przysługuje standardowo?|Co najmniej 11|Co najmniej 6|Art. 29a wymaga odpoczynku nieprzerwanego.
Ile trwa zwykły minimalny odpoczynek tygodniowy?|35 godzin|24 godziny|Wskazuje to art. 29a ust. 3.
Czy strażnicy mogą należeć do związków zawodowych?|Tak|Nie|Art. 30 dopuszcza zrzeszanie się.
Czy strażnikom przysługuje prawo do strajku?|Nie|Tak|Art. 30 wyłącza to prawo.
Czy zatrudniony strażnik może być członkiem partii politycznej?|Nie|Tak|Zakaz obowiązuje w trakcie zatrudnienia.
Czyje zezwolenie jest potrzebne na inne zajęcie zarobkowe?|Komendanta|Kolegi z patrolu|Art. 31 dotyczy także dodatkowego zajęcia zarobkowego.
Jakie przepisy uzupełniają ustawę w sprawach strażników?|O pracownikach samorządowych|O służbie więziennej|Odesłanie zawiera art. 32.
Czy uprzejmość wobec mieszkańca jest obowiązkiem służbowym?|Tak|Nie|Art. 27 wymaga życzliwości i uprzejmości.
Czy strażnik ma stale podnosić kwalifikacje?|Tak|Nie|Doskonalenie zawodowe należy do obowiązków z art. 27.
Czy ujawnienie chronionych informacji znajomym jest dozwolone?|Nie|Tak|Art. 27 wymaga zachowania tajemnicy prawnie chronionej.
`,
);
section(
  'tasks',
  'Zadania w terenie',
  sm,
  `
Czy ochrona spokoju na placu publicznym należy do straży?|Tak|Nie|Art. 11 obejmuje porządek w przestrzeni publicznej.
Czy straż ma pełnię kompetencji Policji w ruchu drogowym?|Nie|Tak|Art. 11 odsyła do ograniczeń prawa drogowego.
Przy awarii technicznej straż może…|Współdziałać w usuwaniu skutków|Wyłącznie wystawiać mandaty|Art. 11 obejmuje współpracę z właściwymi podmiotami.
Czy straż może chronić obiekty komunalne?|Tak|Nie|Art. 11 obejmuje także urządzenia użyteczności publicznej.
Kto może współpracować ze strażą przy imprezie publicznej?|Organizator i inne służby|Wyłącznie sąd|Art. 11 przewiduje wspólne zabezpieczenie porządku.
Co zrobić przy miejscu katastrofy przed przyjazdem właściwych służb?|Zabezpieczyć je przed dostępem osób postronnych|Wpuścić ciekawskich|Art. 11 służy m.in. ochronie śladów i dowodów.
Czy straż może informować mieszkańców o zagrożeniach?|Tak|Nie|Art. 11 obejmuje profilaktykę i informowanie.
Dla kogo ustawa przewiduje konwojowanie wartości pieniężnych przez straż?|Dla potrzeb gminy|Dla dowolnego prywatnego sklepu|Art. 11 ogranicza cel tego zadania.
Czy samo spożycie alkoholu zawsze uzasadnia doprowadzenie do izby wytrzeźwień?|Nie|Tak|Art. 11 przewiduje dodatkowe warunki dotyczące zachowania lub zagrożenia.
Czy przy zagrożeniu zdrowia straż może współdziałać z ratownikami?|Tak|Nie|Ratowanie życia i zdrowia jest wymienione w art. 11.
`,
);
section(
  'power',
  'Uprawnienia',
  sm,
  `
Co poza grzywną można zastosować wobec sprawcy wykroczenia?|Pouczenie|Wyrok pozbawienia wolności|Art. 12 przewiduje środki wychowawcze.
Kiedy wolno legitymować?|W uzasadnionym przypadku|Dla rozrywki|Celem z art. 12 jest ustalenie tożsamości.
Czy sama odmowa rozmowy zawsze uzasadnia ujęcie?|Nie|Tak|Ujęcie z art. 12 wymaga oczywistego bezpośredniego zagrożenia.
Dokąd doprowadzić osobę ujętą na podstawie art. 12?|Do najbliższej jednostki Policji|Do biura rady miasta|Doprowadzenie ma nastąpić niezwłocznie.
Czy kontrola osobista wymaga ustawowej podstawy?|Tak|Nie|Art. 12 określa zarówno przesłanki, jak i sposób kontroli.
Czy do każdego wykroczenia można zastosować mandat straży?|Nie|Tak|Zakres mandatowy wyznaczają odrębne przepisy.
Dokąd kieruje się wniosek o ukaranie?|Do sądu|Do wojewody|Art. 12 odsyła do procedury wykroczeniowej.
Jak strażnik przedstawia się przy czynnościach z art. 12?|Imieniem i nazwiskiem|Jedynie kryptonimem|Art. 22 odróżnia przedstawienie się od okazania dokumentu.
Jak okazać legitymację na żądanie osoby objętej czynnością?|Umożliwić odczytanie i zapisanie danych ustawowych|Jedynie pokazać okładkę|Art. 22 wymienia nazwisko i organ wydający.
Z jakiej ochrony korzysta strażnik przy wykonywaniu czynności służbowych?|Jak funkcjonariusz publiczny|Jak dyplomata|To ochrona przewidziana w art. 23.
`,
);
section(
  'force',
  'Granice przymusu',
  law('2026/244'),
  `
Czy do użycia środka przymusu wystarcza irytacja funkcjonariusza?|Nie|Tak|Art. 6 wymaga ustawowego celu i niezbędności.
Co wyznacza proporcjonalność środka?|Stopień zagrożenia|Liczba widzów|Art. 6 nakazuje dopasowanie do zagrożenia.
Który ze skutecznych środków wybrać?|Możliwie najmniej dolegliwy|Zawsze najbardziej dolegliwy|Art. 6 ogranicza dolegliwość.
Czy po osiągnięciu celu należy odstąpić od dalszego użycia środka?|Tak|Nie|Art. 7 wymaga przerwania działania po osiągnięciu celu.
Czy przy wykorzystaniu środka trzeba minimalizować szkody?|Tak|Nie|Art. 7 obejmuje użycie i wykorzystanie.
Czy przymus może służyć wymierzeniu osobistej kary?|Nie|Tak|Ustawa określa zamknięte cele działania.
Jak nazywa się zastosowanie środka wobec osoby?|Użycie|Wykorzystanie|Art. 4 rozróżnia adresata czynności.
Jak ustawa określa zastosowanie środka wobec zwierzęcia?|Wykorzystanie|Użycie wobec osoby|Art. 4 zalicza zwierzę do przypadków wykorzystania.
Czy przed użyciem środka co do zasady wzywa się do zachowania zgodnego z prawem i uprzedza?|Tak|Nie|Art. 34 przewiduje tę zasadę oraz wyjątki.
Czy po powstaniu obrażeń można całkowicie zignorować potrzebę pomocy?|Nie|Tak|Art. 36 reguluje pomoc i wezwanie ratowników.
`,
);
const kw = law('2026/1372');
section(
  'kw',
  'Kodeks wykroczeń',
  kw,
  `
Czy czyn musi być społecznie szkodliwy, aby stanowił wykroczenie?|Tak|Nie|Art. 1 łączy szkodliwość z ustawowym zakazem pod groźbą kary.
Czy bez możliwości przypisania winy sprawca popełnia wykroczenie?|Nie|Tak|Art. 1 § 2 uzależnia odpowiedzialność od winy.
Od jakiego wieku co do zasady odpowiada się według Kodeksu wykroczeń?|Po ukończeniu 17 lat|Od 21 lat|Art. 8 odnosi wiek do chwili popełnienia czynu.
Czy wykroczenie może być nieumyślne?|Tak|Nie|Art. 5 dopuszcza obie postacie, chyba że przepis wymaga umyślności.
Sprawca przewiduje możliwość czynu i godzi się na niego. Jak działa?|Umyślnie|Zawsze nieumyślnie|Art. 6 obejmuje zamiar ewentualny.
Czy usiłowanie każdego wykroczenia jest karalne?|Nie|Tak|Art. 11 wymaga wyraźnej podstawy ustawowej.
Która z tych reakcji jest karą kodeksową?|Nagana|Pouczenie|Art. 18 wymienia naganę, a art. 41 dotyczy oddziaływania wychowawczego.
Czy strażnik może wymierzyć areszt mandatem?|Nie|Tak|Mandat dotyczy grzywny, areszt jest odrębną karą z art. 18.
Jaki jest podstawowy wymiar aresztu?|5–30 dni|2–6 miesięcy|Art. 19 określa go w dniach.
Ile trwa kara ograniczenia wolności za wykroczenie?|Miesiąc|Rok|Art. 20 określa jednolity czas tej kary.
`,
);
section(
  'cases',
  'Interwencje',
  kw,
  `
Hałas wywołany wybrykiem zakłóca spokój w dzień. Czy art. 51 może mieć zastosowanie?|Tak|Nie|Ochrona spokoju wykracza poza spoczynek nocny.
Który przepis dotyczy zaśmiecania miejsca dostępnego publicznie?|Art. 145|Art. 51|Wyrzucenie śmieci na ulicę ocenia się według art. 145.
Jakiego problemu dotyczy art. 77?|Braku ostrożności przy trzymaniu zwierzęcia|Parkowania na zakazie|Chodzi o środki zwykłe lub nakazane.
Czy art. 77 wymaga, by zwierzę kogoś pogryzło?|Nie|Tak|Sam brak wymaganych środków ostrożności może wypełniać znamiona.
Ktoś celowo fałszywie alarmuje służby, aby wywołać zbędną czynność. Który przepis sprawdzić?|Art. 66|Art. 145|Przepis obejmuje wprowadzanie właściwej instytucji w błąd.
Jakiego czynu dotyczy art. 140?|Publicznego nieobyczajnego wybryku|Samowolnego ustawienia znaku|Kluczowe są publiczny charakter i nieobyczajność wybryku.
Czy używanie nieprzyzwoitych słów w miejscu publicznym może być wykroczeniem?|Tak|Nie|Art. 141 obejmuje również takie wypowiedzi.
Czy przyklejenie afisza w publicznym miejscu do tego nieprzeznaczonym może podlegać karze?|Tak|Nie|Art. 63a określa warunki umieszczania ogłoszeń.
Co chroni art. 144 przed niszczeniem na terenach publicznych?|Roślinność|Tablice rejestracyjne|Przepis dotyczy m.in. zieleni przeznaczonej do użytku publicznego.
Czy przy czynie mniejszej wagi można rozważyć zwrócenie uwagi?|Tak|Nie|Art. 41 pozwala poprzestać na oddziaływaniu wychowawczym.
`,
);
section(
  'procedure',
  'Postępowanie mandatowe',
  law('2026/1336'),
  `
Czy sprawca może odmówić przyjęcia mandatu?|Tak|Nie|Art. 97 § 2 przewiduje odmowę.
Czy trzeba pouczyć o skutkach odmowy?|Tak|Nie|Art. 97 § 3 nakłada ten obowiązek na funkcjonariusza.
Co następuje po odmowie przyjęcia mandatu?|Wniosek o ukaranie do sądu|Automatyczne podwojenie grzywny|Tryb dalszego postępowania określa art. 99.
Czy przy niepewnej tożsamości sprawcy wystarczy samo zdjęcie pojazdu do wskazania konkretnej osoby?|Nie|Tak|Art. 97 wymaga braku wątpliwości co do sprawcy.
Który mandat wydaje się za potwierdzeniem odbioru?|Kredytowany|Zaoczny|Art. 98 § 1 rozróżnia trzy rodzaje mandatów.
Kiedy mandat kredytowany staje się prawomocny?|Przy pokwitowaniu odbioru|Dopiero po zapłacie|Art. 98 § 3 wiąże skutek z odbiorem.
Ile dni na zapłatę przewiduje zwykle mandat kredytowany?|7|30|Art. 98 przewiduje termin od przyjęcia mandatu.
Czy mandat zaoczny staje się prawomocny przez samo wystawienie?|Nie|Tak|Art. 98 wiąże prawomocność z terminową zapłatą.
Czy mandat powinien wskazywać miejsce i czas wykroczenia?|Tak|Nie|Art. 97 wymaga też opisu i kwalifikacji prawnej czynu.
Kto w typowej sprawie o wykroczenie orzeka w pierwszej instancji?|Sąd rejonowy|Urząd miasta|Art. 9 reguluje właściwość sądu.
`,
);
const road = law('2024/1251');
section(
  'traffic',
  'Kontrola ruchu',
  road,
  `
Który artykuł określa zakres kontroli drogowej straży?|129b|26|Art. 129b wymienia osoby i zachowania podlegające kontroli.
Czy straż może kontrolować naruszenie zakazu ruchu w obu kierunkach?|Tak|Nie|Art. 129b wymienia zakaz wyrażony znakiem.
Czy strażnik może kontrolować naruszenia przepisów o postoju?|Tak|Nie|Art. 129b obejmuje zatrzymanie i postój.
Czy naruszenie przepisów o ruchu pieszych mieści się w kontroli straży?|Tak|Nie|Art. 129b obejmuje również pieszych.
Czy straż ma ogólne uprawnienie do radarowej kontroli prędkości samochodów?|Nie|Tak|Takiego zadania nie ma w katalogu art. 129b.
Czy kontrola ruchu rowerów może należeć do straży?|Tak|Nie|Rower jest wymieniony w art. 129b.
Czy przepisy o ruchu hulajnóg elektrycznych obejmuje kontrola straży?|Tak|Nie|Art. 129b wskazuje także urządzenia transportu osobistego.
Czy sam mundur wystarcza do wykonywania kontroli ruchu przez strażnika?|Nie|Tak|Art. 129e przewiduje upoważnienie właściwego organu Policji.
Czy blokada koła jest właściwa, gdy pojazd zagraża bezpieczeństwu?|Nie|Tak|Art. 130a ust. 8 przewiduje blokadę przy braku zagrożenia i utrudnienia ruchu.
Czy straż może unieruchomić pojazd blokadą w ustawowych warunkach?|Tak|Nie|Art. 130a ust. 9 uprawnia do tego również straż.
`,
);
section(
  'parking',
  'Ruch i parkowanie',
  road,
  `
Ile miejsca co najmniej pozostawić pieszym przy dopuszczonym parkowaniu na chodniku?|1,5 m|0,8 m|Art. 47 wymaga też braku utrudnień i spełnienia innych warunków.
Czy wolno zaparkować na przejściu dla pieszych?|Nie|Tak|Art. 49 zakazuje tam nawet zatrzymania.
Jaką minimalną odległość przed przejściem zachować przy zwykłym parkowaniu?|10 m|5 m|Art. 49 zakazuje zatrzymania bliżej niż 10 m przed przejściem.
Czy na dwukierunkowej drodze dwupasowej zakaz obejmuje także 10 m za przejściem?|Tak|Nie|Art. 49 rozszerza zakaz na ten układ drogi.
Czy w strefie zamieszkania można parkować poza wyznaczonymi miejscami?|Nie|Tak|Art. 49 ust. 2 ogranicza postój do miejsc wyznaczonych.
Jaka prędkość obowiązuje w strefie zamieszkania?|20 km/h|50 km/h|Art. 20 ust. 2 dotyczy tej strefy.
Czy można zaparkować tak, by zablokować wyjazd z garażu?|Nie|Tak|Art. 49 zakazuje utrudniania wjazdu i wyjazdu.
Jak długo może trwać dobrowolne unieruchomienie pojazdu, by było zatrzymaniem?|Do minuty|Do pięciu minut|Definicje art. 2 wyłączają z tej granicy sytuacje wynikające z ruchu lub przepisów.
Czy dwuminutowe oczekiwanie na czerwonym świetle to postój?|Nie|Tak|Unieruchomienie wynika z przepisów ruchu, więc to zatrzymanie.
Czy pieszy wchodzący na przejście ma pierwszeństwo przed samochodem?|Tak|Nie|Art. 13 i 26 chronią także wchodzącego, z odrębną regułą dla tramwaju.
`,
);
section(
  'aid',
  'Pierwsza pomoc',
  'https://www.gov.pl/web/zdrowie/sposob-udzielania-pierwszej-pomocy-w-wybranych-naglych-wypadkach',
  `
Co sprawdzić przed podejściem do poszkodowanego?|Bezpieczeństwo miejsca|Ważność jego dowodu|Zagrożenie dla ratownika może uniemożliwić dalszą pomoc.
Jaki numer alarmowy wybrać przy zagrożeniu życia?|112|986|112 kieruje zgłoszenie do właściwych służb ratunkowych.
Co podać dyspozytorowi, aby pomoc trafiła na miejsce?|Dokładną lokalizację|Wyłącznie swoje nazwisko|Warto wskazać adres lub punkt orientacyjny i dojazd.
Ile maksymalnie oceniać prawidłowy oddech nieprzytomnego?|10 sekund|2 minuty|Dłuższe oczekiwanie opóźnia resuscytację.
Czy pojedyncze agonalne westchnięcia u nieprzytomnego to prawidłowy oddech?|Nie|Tak|Wezwij pomoc i rozpocznij resuscytację przy braku prawidłowego oddechu.
Jak często uciskać klatkę piersiową dorosłego podczas RKO?|100–120 razy na minutę|40–60 razy na minutę|Utrzymuj rytm i pozwalaj klatce wracać do pozycji wyjściowej.
Jaka jest docelowa głębokość ucisków u dorosłego?|5–6 cm|1–2 cm|Uciskaj środek klatki piersiowej na odpowiednią głębokość.
Jaki stosunek ucisków do oddechów stosuje przeszkolony ratownik u dorosłego?|30 do 2|5 do 5|Jeśli nie możesz wykonywać oddechów, prowadź same uciski.
Czy wolno dotykać poszkodowanego podczas analizy rytmu przez AED?|Nie|Tak|Odsuń wszystkich i stosuj się do komunikatów urządzenia.
Czy po ułożeniu oddychającej osoby nieprzytomnej w pozycji bezpiecznej nadal kontrolujesz oddech?|Tak|Nie|Oddech może się zatrzymać przed przyjazdem pomocy.
`,
);
section(
  'local',
  'Samorząd',
  law('1990/95'),
  `
Kto tworzy wspólnotę samorządową gminy?|Mieszkańcy|Wyłącznie radni|Art. 1 wiąże wspólnotę z zamieszkaniem.
Czy gmina ma osobowość prawną?|Tak|Nie|Art. 2 przyznaje ją gminie.
Co określa ustrój gminy?|Statut|Mandat karny|Art. 3 wskazuje statut gminy.
Jaki organ pełni funkcję stanowiącą i kontrolną w gminie?|Rada gminy|Komendant straży|Art. 15 określa pozycję rady.
Kto jest organem wykonawczym w mieście takim jak Rybnik?|Prezydent miasta|Rada miasta|Art. 26 reguluje organ wykonawczy.
Czy utrzymanie porządku publicznego należy do zadań własnych gminy?|Tak|Nie|Art. 7 wymienia porządek i bezpieczeństwo obywateli.
Czy zadania własne obejmują gminne drogi i ulice?|Tak|Nie|Art. 7 wskazuje także organizację ruchu drogowego.
Czy gmina może tworzyć jednostki pomocnicze, np. osiedla?|Tak|Nie|Art. 5 dopuszcza m.in. dzielnice i osiedla.
Kto co do zasady stanowi gminne akty prawa miejscowego?|Rada gminy w uchwale|Dyżurny straży|Art. 41 określa zasadę i wyjątki.
Czy mieszkaniec może co do zasady wejść na sesję rady?|Tak|Nie|Art. 11b przewiduje jawność z ograniczeniami ustawowymi.
`,
);
section(
  'pay',
  'Prawa pracownika',
  law('2024/1135'),
  `
Po ilu latach zaliczonej pracy powstaje prawo do dodatku stażowego?|5|2|Art. 38 ustala próg pięciu lat.
Ile wynosi dodatek stażowy po ośmiu zaliczonych latach?|8%|3%|Startuje od 5% i rośnie o punkt za kolejny rok.
Jaka jest podstawa dodatku za wieloletnią pracę?|Wynagrodzenie zasadnicze|Wszystkie świadczenia netto|Art. 38 określa procent zasadniczego.
Jaki jest maksymalny procent dodatku stażowego?|20%|35%|Limit pracowników samorządowych wynosi 20%.
Czy poprzednie zakończone okresy zatrudnienia mogą się liczyć do stażu?|Tak|Nie|Art. 38 nakazuje uwzględniać także inne zaliczane okresy.
Kiedy przypada pierwszy ustawowy jubileusz?|Po 20 latach|Po 15 latach|Art. 38 przewiduje wtedy 75% miesięcznego wynagrodzenia.
Jaka nagroda jubileuszowa przysługuje po 25 latach?|100%|200%|To równowartość jednego miesięcznego wynagrodzenia.
Jaki procent jubileuszowy dotyczy 30 lat pracy?|150%|300%|300% dotyczy jubileuszu po 40 latach.
Czy dodatek funkcyjny jest automatyczny na każdym stanowisku?|Nie|Tak|Art. 36 przewiduje możliwość jego przyznania.
Czy zwiększenie obowiązków może uzasadniać dodatek specjalny?|Tak|Nie|Art. 36 obejmuje okresowe zwiększenie obowiązków lub dodatkowe zadania.
`,
);
const common = bank.length;
section(
  'lomza-contact',
  'Łomża',
  sources.lomza,
  `
Przy której ulicy mieści się Straż Miejska Łomży?|Sikorskiego|Reymonta|Miejski wykaz podaje ul. gen. W. Sikorskiego.
Jaki numer budynku ma siedziba łomżyńskiej straży?|176A|54|Numer zawiera literę A.
Który numer urząd podaje jako kontakt ze strażą?|86 215 67 56|32 422 72 54|Łomża używa numeru kierunkowego 86.
W jakiej domenie jest służbowy adres e-mail łomżyńskiej straży?|um.lomza.pl|sm.rybnik.pl|Kontakt to straz.miejska@um.lomza.pl.
O której według strony miasta rozpoczyna pracę biuro straży w poniedziałek?|7.30|9.00|Godziny biurowe 7.30–15.30 nie określają godzin patroli.
Czy na stronie jednostki podano sobotę jako zwykły dzień pracy biura?|Nie|Tak|Wskazano poniedziałek–piątek.
Jaki kod pocztowy ma adres jednostki w Łomży?|18-400|44-200|Kod przy ul. Sikorskiego to 18-400.
`,
);
section(
  'lomza-report',
  'Łomża',
  'https://www.lomza.pl/index.php?wiad=14176',
  `
W którym roku utworzono miejską straż w Łomży?|1991|1997|Uchwała poprzedza obecną ustawę o strażach gminnych.
Kto zdecydował o utworzeniu straży w Łomży?|Rada Miejska Łomży|Sejmik województwa|Sprawozdanie wskazuje uchwałę nr 95/XIV.
Kiedy podjęto uchwałę o powołaniu łomżyńskiej straży?|26 czerwca 1991|15 września 1991|Czerwiec to data uchwały, a wrzesień rozpoczęcia pracy.
W którym miesiącu straż w Łomży rozpoczęła działalność?|We wrześniu|W grudniu|Pierwszym dniem był 15 września 1991 roku.
W jakim budynku działa łomżyńska straż?|Hali Targowej|Dworca kolejowego|Raport wskazuje Halę przy Sikorskiego.
Czy według raportu za 2025 r. straż jest w strukturze Urzędu Miasta Łomży?|Tak|Nie|Jednostka zachowała odrębne planowanie i realizację zadań.
Ile osób zatrudniała łomżyńska straż na koniec 2025 r.?|12|25|Raport liczy także pracowników monitoringu i administracji.
Ile osób obsługiwało monitoring pod koniec 2025 r.?|4|8|To odrębna grupa w zestawieniu zatrudnienia.
Ilu strażników terenowych wyróżnia raport za 2025 r.?|3|12|Dwanaście dotyczy całego zespołu.
Jaką drugą rolę pełnił oskarżyciel publiczny według raportu Łomży?|Dyżurnego|Sędziego|W strukturze połączono prowadzenie spraw i dyżur.
Co w Łomży nazywano Smogobusem?|Pojazd badający jakość powietrza|Autobus szkolny|Raport opisuje jego użycie podczas alarmów smogowych.
Ile oznakowanych pojazdów wymienia raport Łomży za 2025 r.?|3|9|Jednym był pojazd specjalistyczny.
Która aplikacja wspierała łomżyńskie patrole przy dokumentowaniu wykroczeń?|eMandatGO|mObywatel jako jedyny rejestr|Raport wymienia cztery telefony z eMandatGO.
Jaki park wskazano jako przykład wykrycia niszczenia urządzeń?|Jana Pawła II|Łazienki Królewskie|Wykorzystano informacje z monitoringu miejskiego.
Czy nagrania z Łomży pomagały wykrywać sprawców także po zdarzeniu?|Tak|Nie|Raport opisuje analizę zapisów poza czasem obserwacji na żywo.
Jaka akcja w raporcie dotyczy bezpiecznego dotarcia uczniów na lekcje?|Bezpieczna droga do szkoły|Znicz|To jedno z działań ukierunkowanych na ruch drogowy.
Czy w 2025 r. w Łomży organizowano wspólne patrole z Policją?|Tak|Nie|Raport opisuje współpracę obu służb.
Jaką liczbę kontroli pieców CO podano za 2025 r.?|340|31|31 to liczba nałożonych mandatów, a nie liczba kontroli.
`,
);
section(
  'warszawa-offer',
  'Warszawa',
  offer,
  `
Pod jakim adresem mieści się warszawska straż według oferty 979?|Młynarska 43/45|Reymonta 54|Ten adres podano również do korespondencji.
W jakiej formie zatrudnia Warszawa w ogłoszeniu 979?|Umowa o pracę|Umowa o dzieło|Oferta dotyczy etatu aplikanta.
Jaką podstawę brutto podano dla aplikanta w ofercie 979?|7200 zł|8640 zł|Wyższa kwota zawiera maksymalny staż.
Ile wynosił górny pułap pensji ze stażem podczas szkolenia w ofercie 979?|8640 zł|9000 zł|7200 zł powiększone o 20% daje 8640 zł.
Czy pierwsza premia w ofercie 979 wynosiła 300 zł brutto?|Tak|Nie|Przewidziano ją po zdaniu egzaminu.
Czy kolejne premie w ofercie 979 gwarantowano w tej samej kwocie?|Nie|Tak|Ich poziom zależy od oceny pracy.
Kiedy oferta 979 przewiduje możliwość awansu na młodszego strażnika?|Po roku|Po tygodniu|To możliwość, a nie automatyczna zmiana stanowiska.
Co było niezbędne na etapie wysłania oferty 979?|CV|Patent żeglarski|Patent należy do wymagań dodatkowych.
Czy prawo jazdy B w ogłoszeniu 979 było warunkiem niezbędnym?|Nie|Tak|Znalazło się wśród wymagań dodatkowych.
Jaką wiedzę o mieście wyróżniono w ofercie 979?|Topografię Warszawy|Budowę silników|Znajomość miasta pomaga przy interwencjach.
Który kurs wskazano jako dodatkowy atut?|Kwalifikowanej pierwszej pomocy|Księgowości|KPP jest na liście kwalifikacji dodatkowych.
Jaki limit załączników e-mail podano w naborze 979?|20 MB|2 MB|Limit dotyczy łącznej wielkości plików.
Co rozstrzygało o terminowości przesyłki pocztowej w naborze 979?|Data wpływu|Sam stempel pocztowy|Dokumenty musiały dotrzeć do jednostki na czas.
Czy w naborze 979 przewidziano e-Doręczenia?|Tak|Nie|To jedna z trzech wskazanych dróg złożenia oferty.
Czy kandydat bez szkolenia podstawowego mógł ubiegać się o pracę w naborze 979?|Tak|Nie|Szkolenie można było ukończyć w trakcie zatrudnienia.
`,
);
section(
  'warszawa-test',
  'Warszawa',
  info,
  `
Ile trwa szkolenie opisane w warszawskim informatorze 2026?|3 miesiące|9 miesięcy|Szkolenie łączy teorię i zajęcia ruchowe.
Czy szkolenie w Warszawie opisano jako skoszarowane?|Nie|Tak|Informator wprost wyklucza tę formę.
Czy w Warszawie test wiedzy zawsze poprzedza próby fizyczne?|Nie|Tak|Decyzję o teście podejmuje przewodniczący komisji.
Ile pompek w 30 sekund wymaga warszawski informator?|18|22|22 to próg przysiadów.
Ile siadów z leżenia trzeba wykonać w Warszawie w 30 sekund?|18|15|Obowiązuje takie samo minimum jak dla pompek.
Jaki jest warszawski próg przysiadów w 30 sekund?|22|18|Wymagana liczba jest o cztery większa niż dla siadów.
Jaką długość odcinka ma warszawski bieg wahadłowy?|10 metrów|20 metrów|Próba składa się z dziesięciu takich odcinków.
Czy wynik 34,0 s mieści się w limicie Warszawy?|Tak|Nie|Czas nie może przekraczać 34 sekund.
Które przewroty obejmuje warszawska próba?|W przód i w tył|Tylko w przód|Informator wymienia dwa kierunki.
Jak zakończyć oba przewroty w warszawskim teście?|W pozycji stojącej|W siadzie|Tę pozycję wskazano w informatorze.
`,
);
section(
  'rybnik-contact',
  'Rybnik',
  sources.rybnik,
  `
Przy której ulicy działa rybnicka straż?|Reymonta|Młynarskiej|BIP Rybnika wskazuje ul. Reymonta.
Jaki numer budynku ma rybnicka straż?|54|176A|Adres jednostki to Reymonta 54.
Który numer stacjonarny BIP przypisuje rybnickiej straży?|32 422 72 54|86 215 67 56|Rybnik ma numer kierunkowy 32.
Jaki krótki numer kontaktowy straży podaje Rybnik?|986|998|BIP wymienia go obok numeru stacjonarnego straży.
Jaka jest domena sekretariatu straży w Rybniku?|sm.rybnik.pl|um.lomza.pl|Adres to sekretariat@sm.rybnik.pl.
Gdzie w Rybniku jest główny adres urzędu miasta?|Chrobrego 2|Reymonta 54|Reymonta to adres jednostki straży.
`,
);
section(
  'rybnik-map',
  'Rybnik',
  'https://www.rybnik.eu/miasto/dzielnice-miasta',
  `
Ile dzielnic wymienia miejski wykaz Rybnika?|27|18|Lista obejmuje dzielnice od Boguszowic Osiedla po Zebrzydowice.
Która para nazw rozróżnia dwie dzielnice Boguszowic?|Osiedle i Stare|Północ i Południe|Miasto wyróżnia Boguszowice Osiedle i Boguszowice Stare.
Która nazwa jest dzielnicą Rybnika?|Maroko-Nowiny|Praga-Północ|Maroko-Nowiny figuruje w miejskim wykazie.
Czy Meksyk to także nazwa dzielnicy Rybnika?|Tak|Nie|To odrębna dzielnica w wykazie miasta.
Która nazwa z członem „Piaski” jest poprawna dla Rybnika?|Paruszowiec-Piaski|Kamień-Piaski|Kamień stanowi osobną dzielnicę.
Które określenie widnieje w wykazie dzielnic Rybnika?|Rybnik-Północ|Rybnik-Zachód|Oficjalny wykaz stosuje człon Północ.
Czy Niedobczyce i Niewiadom są jedną dzielnicą?|Nie|Tak|W wykazie występują oddzielnie.
Czy rybnicki wykaz dzielnic obejmuje Zebrzydowice?|Tak|Nie|W Rybniku to również nazwa dzielnicy.
Która dzielnica Rybnika nosi nazwę z członem „Ligocka”?|Ligota-Ligocka Kuźnia|Rybnicka Kuźnia|Rybnicka Kuźnia jest odrębną dzielnicą.
`,
);
section(
  'rybnik-history',
  'Rybnik',
  'https://www.rybnik.eu/miasto/o-miescie/historia',
  `
Kiedy nastąpiła lokacja Rybnika według portalu miasta?|Przed 1308 r.|Po 1800 r.|Portal opisuje lokację na prawie niemieckim.
Z jaką działalnością kojarzyła się dawna gospodarka Rybnika?|Hodowlą ryb|Połowami oceanicznymi|Miasto rozwijało też handel i rzemiosło.
Kiedy Rybnik wrócił w granice Polski po I wojnie światowej?|1922|1945|W historii miasta okres międzywojennej Polski zaczyna się w 1922 r.
W jakich powstaniach uczestniczyli rybniczanie po I wojnie światowej?|Śląskich|Listopadowym|Rybnik stanowił ważny ośrodek przygotowań na Śląsku.
`,
);
section(
  'rybnik-places',
  'Rybnik',
  'https://www.rybnik.eu/miasto/o-miescie/zabytki',
  `
Jakiego patrona ma rybnicka bazylika mniejsza?|Św. Antoniego Padewskiego|Św. Wawrzyńca|Św. Wawrzyniec patronuje drewnianemu kościołowi.
W której dzielnicy znajduje się drewniany kościół św. Wawrzyńca?|Ligota-Ligocka Kuźnia|Maroko-Nowiny|Portal miasta wskazuje tę dzielnicę w opisie kościoła.
W którym roku wzniesiono zabytkowy rybnicki ratusz z wieżą zegarową?|1822|1717|Ratusz zastąpił wcześniejszy drewniany budynek.
Który obiekt poprzemysłowy znajduje się w Rybniku?|Zabytkowa Kopalnia Ignacy|Kopalnia Guido|Rybnicki portal opisuje jej zabytkowe maszyny wyciągowe.
Które szyby wiążą się z kopalnią Ignacy?|Głowacki i Kościuszko|Daniłowicz i Regis|Zachowano maszyny wyciągowe obu szybów.
Jaki napęd mają zabytkowe maszyny wyciągowe Ignacego?|Parowy|Wiatrowy|Miasto wymienia je jako szczególnie cenne zabytki techniki.
`,
);
export const questionsFor = (city: City) => [
  ...bank.slice(0, common),
  ...bank.slice(common).filter((q) => q.id.startsWith(city + '-')),
];
