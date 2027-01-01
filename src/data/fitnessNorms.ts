import type { AgeGroup, Gender, PolicjaTrialId, SgTrialId } from '../types/app';

export interface SgTrialNormNumeric {
  dst: number; // ocena 3
  db: number; // ocena 4
  bdb: number; // ocena 5
  higherIsBetter: boolean;
  unit: string;
}

export interface SgNormSet {
  pompki: SgTrialNormNumeric;
  koperta: SgTrialNormNumeric;
  skok: SgTrialNormNumeric;
  skretosklony: SgTrialNormNumeric;
  sklonDescriptions: {
    dst: string;
    db: string;
    bdb: string;
  };
  bieg: SgTrialNormNumeric & { distanceLabel: string };
}

export const SG_NORMS: Record<Gender, Record<AgeGroup, SgNormSet>> = {
  M: {
    under30: {
      pompki: { dst: 25, db: 30, bdb: 35, higherIsBetter: true, unit: 'powt.' },
      koperta: { dst: 26.4, db: 25.8, bdb: 25.0, higherIsBetter: false, unit: 's' },
      skok: { dst: 195, db: 215, bdb: 235, higherIsBetter: true, unit: 'cm' },
      skretosklony: { dst: 36, db: 40, bdb: 43, higherIsBetter: true, unit: 'powt.' },
      sklonDescriptions: {
        dst: 'Palcami obu rąk dotknąć palców stóp i utrzymać 3 s',
        db: 'Palcami obu rąk dotknąć podłoża i utrzymać 3 s',
        bdb: 'Oprzeć się na całych dłoniach o podłoże i utrzymać 3 s',
      },
      bieg: {
        dst: 280, // 4:40
        db: 265, // 4:25
        bdb: 250, // 4:10
        higherIsBetter: false,
        unit: 'min:s',
        distanceLabel: '1000 m',
      },
    },
    over31: {
      pompki: { dst: 21, db: 26, bdb: 31, higherIsBetter: true, unit: 'powt.' },
      koperta: { dst: 27.5, db: 26.9, bdb: 26.1, higherIsBetter: false, unit: 's' },
      skok: { dst: 185, db: 205, bdb: 225, higherIsBetter: true, unit: 'cm' },
      skretosklony: { dst: 33, db: 37, bdb: 40, higherIsBetter: true, unit: 'powt.' },
      sklonDescriptions: {
        dst: 'Chwycić oburącz kostki i utrzymać 3 s',
        db: 'Palcami obu rąk dotknąć palców stóp i utrzymać 3 s',
        bdb: 'Palcami obu rąk dotknąć podłoża i utrzymać 3 s',
      },
      bieg: {
        dst: 290, // 4:50
        db: 275, // 4:35
        bdb: 260, // 4:20
        higherIsBetter: false,
        unit: 'min:s',
        distanceLabel: '1000 m',
      },
    },
  },
  K: {
    under30: {
      pompki: { dst: 14, db: 18, bdb: 20, higherIsBetter: true, unit: 'powt.' },
      koperta: { dst: 27.8, db: 27.1, bdb: 26.4, higherIsBetter: false, unit: 's' },
      skok: { dst: 160, db: 175, bdb: 190, higherIsBetter: true, unit: 'cm' },
      skretosklony: { dst: 34, db: 38, bdb: 41, higherIsBetter: true, unit: 'powt.' },
      sklonDescriptions: {
        dst: 'Palcami obu rąk dotknąć podłoża i utrzymać 3 s',
        db: 'Oprzeć się na całych dłoniach o podłoże i utrzymać 3 s',
        bdb: 'Dotknąć głową kolan i utrzymać 3 s',
      },
      bieg: {
        dst: 180, // 3:00
        db: 170, // 2:50
        bdb: 155, // 2:35
        higherIsBetter: false,
        unit: 'min:s',
        distanceLabel: '600 m',
      },
    },
    over31: {
      pompki: { dst: 12, db: 16, bdb: 18, higherIsBetter: true, unit: 'powt.' },
      koperta: { dst: 28.5, db: 27.8, bdb: 27.1, higherIsBetter: false, unit: 's' },
      skok: { dst: 150, db: 165, bdb: 180, higherIsBetter: true, unit: 'cm' },
      skretosklony: { dst: 32, db: 36, bdb: 39, higherIsBetter: true, unit: 'powt.' },
      sklonDescriptions: {
        dst: 'Palcami obu rąk dotknąć palców stóp i utrzymać 3 s',
        db: 'Palcami obu rąk dotknąć podłoża i utrzymać 3 s',
        bdb: 'Oprzeć się na całych dłoniach o podłoże i utrzymać 3 s',
      },
      bieg: {
        dst: 185, // 3:05
        db: 175, // 2:55
        bdb: 160, // 2:40
        higherIsBetter: false,
        unit: 'min:s',
        distanceLabel: '600 m',
      },
    },
  },
};

export interface TrialMeta {
  name: string;
  shortName: string;
  technique: string;
  mistakes: string[];
  timerPreset?: { label: string; mode: 'stopwatch' | 'countdown'; seconds?: number };
}

export const SG_TRIAL_META: Record<SgTrialId, TrialMeta> = {
  pompki: {
    name: 'Uginanie i prostowanie ramion w podporze leżąc przodem (pompki)',
    shortName: 'Pompki',
    technique:
      'Ciało w linii prostej od głowy do pięt, dłonie na szerokość barków. Ugięcie ramion do pełnego zakresu (klatka blisko podłoża) i pełne wyprostowanie bez przerw na odpoczynek.',
    mistakes: [
      'Zalamanie bioder w dół lub unoszenie pośladków.',
      'Niepełny wyprost łokci lub zbyt płytkie zejście.',
      'Zatrzymanie się w górze na odpoczynek.',
    ],
  },
  koperta: {
    name: 'Bieg zwinnościowy „koperta”',
    shortName: 'Koperta',
    technique:
      'Prostokąt 3 m × 5 m z 5 chorągiewkami (4 w narożnikach i 1 w środku). Start ze stania, obiegaj chorągiewki blisko biodrem i obniżaj środek ciężkości na zakrętach.',
    mistakes: [
      'Przewrócenie chorągiewki lub pomylenie kolejności omijania.',
      'Zbyt szeroki łuk — strata 0,5–1,5 s.',
      'Śliskie obuwie halowe (weź buty z dobrą przyczepnością).',
    ],
    timerPreset: { label: 'Stoper: Koperta', mode: 'stopwatch' },
  },
  skok: {
    name: 'Skok w dal z miejsca obunóż',
    shortName: 'Skok w dal',
    technique:
      'Stopy ustawione równolegle przed linią, energiczny zamach ramion, dynamiczny wyprost bioder i kolan. Lądowanie miękkie z wyrzuceniem rąk w przód.',
    mistakes: [
      'Nadepnięcie linii wybicia.',
      'Podparcie się ręką z tyłu przy lądowaniu (mierzy się najblizszy ślad).',
      'Krok do tyłu po wylądowaniu.',
    ],
  },
  skretosklony: {
    name: 'Skrętoskłony tułowia w czasie 1 minuty',
    shortName: 'Skrętoskłony (60 s)',
    technique:
      'Leżenie tyłem, kolana ugięte, stopy przytrzymywane lub zablokowane, ręce splecione za głową. Naprzemiennie dotykaj prawym łokciem lewego kolana i lewym łokciem prawego, a łopatkami wracaj do maty.',
    mistakes: [
      'Ciągnięcie karku rękami zamiast pracy brzucha.',
      'Niedotykanie łokciem przeciwnego kolana.',
      'Brak powrotu łopatek na podłoże.',
    ],
    timerPreset: { label: 'Timer: 60 s', mode: 'countdown', seconds: 60 },
  },
  sklon: {
    name: 'Skłon tułowia w przód (gibkość)',
    shortName: 'Skłon w przód (3 s)',
    technique:
      'Z postawy zasadniczej ze złączonymi stopami, bez uginania kolan, wykonaj płynny skłon w przód i utrzymaj najniższą pozycję przez pełne 3 sekundy.',
    mistakes: [
      'Uginanie kolan choćby lekko.',
      '„Pulsowanie” zamiast stabilnego utrzymania 3 s.',
      'Brak rozgrzewki tyłu uda przed testem.',
    ],
    timerPreset: { label: 'Timer: 3 s', mode: 'countdown', seconds: 3 },
  },
  bieg: {
    name: 'Bieg wytrzymałościowy (1000 m M / 600 m K)',
    shortName: 'Bieg 1000 m',
    technique:
      'Rozłóż tempo równo: pierwsze 200 m spokojniej (bez zrywu), środek utrzymaj stałym rytmem oddechu, a ostatnie 250 m przyspiesz na finisz.',
    mistakes: [
      'Zbyt szybki start — „ściana” już po 400 m.',
      'Bieg po zewnętrznym torze (dodatkowe metry).',
      'Brak nawodnienia i snu w nocy przed testem.',
    ],
    timerPreset: { label: 'Stoper: Bieg', mode: 'stopwatch' },
  },
};

export interface PolicjaThreshold {
  points: number;
  min: number; // for higherIsBetter
  max: number; // for lowerIsBetter
}

/**
 * Tabela na podstawie Rozporządzenia MSWiA z 14 lutego 2025 r. (Dz.U. 2025 poz. 248).
 * Test identyczny dla wszystkich kandydatów (bez podziału na płeć i wiek).
 * Każda próba: 8–15 pkt (lub 0 = oblany cały test). Min. suma do zaliczenia: 32 pkt.
 */
export const POLICJA_NORMS: Record<
  PolicjaTrialId,
  {
    name: string;
    shortName: string;
    unit: string;
    higherIsBetter: boolean;
    minPass: number;
    maxFor15: number;
    thresholds: PolicjaThreshold[];
    technique: string;
    mistakes: string[];
    timerPreset?: { label: string; mode: 'stopwatch' | 'countdown'; seconds?: number };
  }
> = {
  pilka: {
    name: 'Rzut oburącz zza głowy do przodu piłką lekarską (3 kg)',
    shortName: 'Piłka lekarska 3 kg',
    unit: 'm',
    higherIsBetter: true,
    minPass: 4.5,
    maxFor15: 10.5,
    thresholds: [
      { points: 15, min: 10.5, max: 99 },
      { points: 14, min: 10.0, max: 10.49 },
      { points: 13, min: 9.5, max: 9.99 },
      { points: 12, min: 9.0, max: 9.49 },
      { points: 11, min: 8.5, max: 8.99 },
      { points: 10, min: 8.0, max: 8.49 },
      { points: 9, min: 7.5, max: 7.99 },
      { points: 8, min: 4.5, max: 7.49 },
    ],
    technique:
      'Stopy w rozkroku przed linią, mocne odchylenie tułowia, wyrzut pod kątem ok. 45° oburącz zza głowy. Masz dwie próby — liczy się lepsza.',
    mistakes: [
      'Dotknięcie lub przekroczenie linii rzutu stopą.',
      'Rzut niesymetryczny / jednorącz.',
      'Zbyt płaski tor lotu piłki.',
    ],
  },
  brzuszki: {
    name: 'Siady z leżenia na plecach w czasie 30 sekund',
    shortName: 'Brzuszki (30 s)',
    unit: 'powt.',
    higherIsBetter: true,
    minPass: 14,
    maxFor15: 27,
    thresholds: [
      { points: 15, min: 27, max: 999 },
      { points: 14, min: 26, max: 26 },
      { points: 13, min: 25, max: 25 },
      { points: 12, min: 24, max: 24 },
      { points: 11, min: 22, max: 23 },
      { points: 10, min: 20, max: 21 },
      { points: 9, min: 18, max: 19 },
      { points: 8, min: 14, max: 17 },
    ],
    technique:
      'Dynamiczne, równe tempo od pierwszej sekundy. Łokcie dotykają kolan w górze i wracają na matę w dole; nie odrywaj bioder od podłoża.',
    mistakes: [
      'Unoszenie bioder przy odbiciu.',
      'Brak kontaktu łokci z kolanami lub matą.',
      'Zmarnowanie czasu na wolny start.',
    ],
    timerPreset: { label: 'Timer: 30 s', mode: 'countdown', seconds: 30 },
  },
  koperta_pol: {
    name: 'Bieg ze zmianą kierunku (koperta — 3 okrążenia)',
    shortName: 'Koperta (3 okr.)',
    unit: 's',
    higherIsBetter: false,
    minPass: 33.0,
    maxFor15: 25.0,
    thresholds: [
      { points: 15, min: 0, max: 25.0 },
      { points: 14, min: 25.01, max: 26.0 },
      { points: 13, min: 26.01, max: 27.0 },
      { points: 12, min: 27.01, max: 28.0 },
      { points: 11, min: 28.01, max: 29.0 },
      { points: 10, min: 29.01, max: 30.0 },
      { points: 9, min: 30.01, max: 31.5 },
      { points: 8, min: 31.51, max: 33.0 },
    ],
    technique:
      '3 pełne okrążenia wokół 5 stojaków. Pilnuj kroków hamujących i nie przewróć stojaka — każdy błąd techniczny zeruje próbę.',
    mistakes: [
      'Pomylenie trasy lub liczby okrążeń.',
      'Przewrócenie stojaka barkiem.',
      'Brak kontroli prędkości na ostrych nawrotach.',
    ],
    timerPreset: { label: 'Stoper: Koperta', mode: 'stopwatch' },
  },
  wahadlowy: {
    name: 'Bieg z obieganiem stojaków w czasie 90 sekund (odcinki 10 m)',
    shortName: 'Wahadłowy (90 s)',
    unit: 'odc.',
    higherIsBetter: true,
    minPass: 19,
    maxFor15: 24,
    thresholds: [
      { points: 15, min: 24, max: 999 },
      { points: 14, min: 23, max: 23 },
      { points: 13, min: 22, max: 22 },
      { points: 12, min: 21, max: 21 },
      { points: 11, min: 20, max: 20 },
      { points: 10, min: 19, max: 19 },
    ],
    technique:
      'Bieg wahadłowy wokół dwóch stojaków rozstawionych co 10 m. Liczą się pełne zaliczone odcinki 10 m w 90 s. Utrzymaj równe tempo i niskie nawroty.',
    mistakes: [
      'Spalenie sił w pierwszych 25 sekundach.',
      'Przewrócenie stojaka na nawrocie.',
      'Bieganie zbyt szerokich łuków.',
    ],
    timerPreset: { label: 'Timer: 90 s', mode: 'countdown', seconds: 90 },
  },
};
