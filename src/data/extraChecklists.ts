export interface SimpleChecklistItem {
  id: string;
  title: string;
  detail: string;
  group?: string;
}

/**
 * Dane i dokumenty do przygotowania PRZED wypełnieniem
 * Ankiety Bezpieczeństwa Osobowego (ABO).
 */
export const ABO_CHECKLIST: SimpleChecklistItem[] = [
  {
    id: 'abo-1',
    title: 'Adresy zamieszkania z ostatnich 10 lat',
    detail: 'Dokładne adresy oraz daty (miesiąc i rok) zamieszkania i zameldowania — także akademiki i wynajem.',
  },
  {
    id: 'abo-2',
    title: 'Historia szkół i uczelni z datami',
    detail: 'Pełne nazwy szkół średnich, policealnych i uczelni wyższych, adresy, kierunki oraz daty rozpoczęcia i ukończenia.',
  },
  {
    id: 'abo-3',
    title: 'Zatrudnienie, umowy cywilnoprawne i ZUS',
    detail: 'Lista pracodawców (nazwa, adres, stanowisko, okresy), ewentualna działalność gospodarcza lub rejestracja w UP (można sprawdzić na PUE ZUS).',
  },
  {
    id: 'abo-4',
    title: 'Wyjazdy zagraniczne',
    detail: 'Kraje, cele podróży i orientacyjne daty pobytu za granicą (szczególnie dłuższe wyjazdy lub poza UE).',
  },
  {
    id: 'abo-5',
    title: 'Dane najbliższej rodziny i partnera',
    detail: 'Rodzice, rodzeństwo, małżonek / partner (także byli małżonkowie): imiona, nazwiska (rodowe), daty i miejsca urodzenia, adresy, zawody.',
  },
  {
    id: 'abo-6',
    title: 'Dokumenty tożsamości i seria/numer paszportu',
    detail: 'Dowód osobisty, paszport, książeczka wojskowa oraz numery kont bankowych i kart kredytowych (jeśli wymagane w części finansowej).',
  },
  {
    id: 'abo-7',
    title: 'Historia prawna, mandaty i postępowania',
    detail: 'Sprawdź ewentualne dawne mandaty, kolizje, wykroczenia lub sprawy sądowe/komornicze — pełna szczerość jest kluczowa.',
  },
  {
    id: 'abo-8',
    title: 'Zobowiązania finansowe i majątek',
    detail: 'Kredyty, pożyczki, leasingi, nieruchomości, pojazdy oraz przybliżone kwoty miesięcznych rat.',
  },
  {
    id: 'abo-9',
    title: 'Osoby wskazane jako referencje / znajomi',
    detail: 'Imiona, nazwiska, aktualne adresy i numery telefonów osób, które mogą potwierdzić Twoje dane i opinię.',
  },
  {
    id: 'abo-10',
    title: 'Służba wojskowa / inne formacje i uprawnienia',
    detail: 'Przydział wojskowy, WOT, wcześniejsze próby rekrutacji do służb mundurowych oraz posiadane poświadczenia bezpieczeństwa.',
  },
];

/**
 * Kategoryzowana checklista pakowania na kluczowe dni rekrutacji.
 */
export const EXAM_DAY_CHECKLIST: SimpleChecklistItem[] = [
  // Złożenie dokumentów
  {
    id: 'bag-doc-1',
    group: 'Złożenie dokumentów',
    title: 'Dowód osobisty + aktualne kserokopie',
    detail: 'Oryginał do wglądu oraz kompletne, czytelne kopie wszystkich wymaganych dokumentów w jednej teczce.',
  },
  {
    id: 'bag-doc-2',
    group: 'Złożenie dokumentów',
    title: 'Wypełnione podanie, kwestionariusz i oświadczenia',
    detail: 'Podpisane czarnym lub niebieskim długopisem (weź zapasowy egzemplarz bez błędów na wszelki wypadek).',
  },
  {
    id: 'bag-doc-3',
    group: 'Złożenie dokumentów',
    title: 'Świadectwa, dyplomy i certyfikaty punktowane',
    detail: 'Szkoła średnia/studia, prawo jazdy, certyfikaty językowe, ratownictwo, uprawnienia instruktorskie.',
  },
  {
    id: 'bag-doc-4',
    group: 'Złożenie dokumentów',
    title: 'Dwa długopisy (niebieski i czarny) oraz koszulki',
    detail: 'Na miejscu często trzeba uzupełnić datę, parafkę lub dodatkowe oświadczenie.',
  },

  // Dzień TSF (SG / KSP)
  {
    id: 'bag-tsf-1',
    group: 'Dzień TSF (SG / KSP)',
    title: 'Dowód osobisty i zaświadczenie lekarskie (SG — max 30 dni!)',
    detail: 'Bez ważnego zaświadczenia od lekarza (SG) nie zostaniesz dopuszczony do testu sprawności fizycznej.',
  },
  {
    id: 'bag-tsf-2',
    group: 'Dzień TSF (SG / KSP)',
    title: 'Obuwie halowe z przyczepną, niebrudzącą podeszwą',
    detail: 'Kluczowe przy kopercie i biegu wahadłowym — przetestuj wcześniej, czy nie ślizga się na parkiecie.',
  },
  {
    id: 'bag-tsf-3',
    group: 'Dzień TSF (SG / KSP)',
    title: 'Strój sportowy i zapasowa koszulka',
    detail: 'Wygodne spodenki/legginsy, sportowa koszulka, skarpety oraz bluza na rozgrzewkę i oczekiwanie.',
  },
  {
    id: 'bag-tsf-4',
    group: 'Dzień TSF (SG / KSP)',
    title: 'Woda, lekka przekąska i mały ręcznik',
    detail: 'Izotonik lub woda mineralna, banan/baton energetyczny, ręcznik oraz ew. plaster sportowy.',
  },

  // Test wiedzy / Rozmowa / Psycholog
  {
    id: 'bag-exam-1',
    group: 'Test wiedzy / Rozmowa / Psycholog',
    title: 'Dowód osobisty i potwierdzenie terminu (SMS / e-mail)',
    detail: 'Przybądź co najmniej 20–30 minut wcześniej na kontrolę wejścia do jednostki.',
  },
  {
    id: 'bag-exam-2',
    group: 'Test wiedzy / Rozmowa / Psycholog',
    title: 'Schludny strój wizytowy (rozmowa kwalifikacyjna)',
    detail: 'Koszula / marynarka, eleganckie spodnie i zakryte buty — pierwsze wrażenie ma znaczenie.',
  },
  {
    id: 'bag-exam-3',
    group: 'Test wiedzy / Rozmowa / Psycholog',
    title: 'Okulary / soczewki (jeśli używasz) oraz woda',
    detail: 'Na testach psychologicznych i teście wiedzy wygodnie mieć wodę bez głośnej butelki i pełen komfort wzroku.',
  },
  {
    id: 'bag-exam-4',
    group: 'Test wiedzy / Rozmowa / Psycholog',
    title: 'Wypełniony brudnopis / notatki do szybkiej powtórki',
    detail: 'Schowaj telefon przed wejściem na salę (na egzaminie musi być wyłączony lub złożony w depozycie).',
  },
];
