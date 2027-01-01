export const BASE_AMOUNT_2026 = 2259.01;
export const HEALTH_INSURANCE_RATE = 0.09;
export const UNDER26_EXEMPT_ANNUAL_LIMIT = 85528;
export const TAX_FREE_MONTHLY_CREDIT = 300; // 3 600 zł / 12 mies.
export const STANDARD_TAX_COST = 250; // KUP miesięczne
export const PIT_RATE_LOW = 0.12;
export const PIT_RATE_HIGH = 0.32;
export const PIT_THRESHOLD_ANNUAL = 120000;

export interface SalaryOption {
  id: string;
  label: string;
  multiplier: number;
}

/**
 * Oficjalna tabela dodatku za stopień w Policji (rozp. MSWiA).
 * Mnożnik kwoty bazowej 2026 (2 259,01 zł), wynik zaokrąglany w górę do 10 groszy.
 */
export const POLICJA_RANK_OPTIONS: SalaryOption[] = [
  { id: 'posterunkowy', label: 'Posterunkowy', multiplier: 0.96 },
  { id: 'st_posterunkowy', label: 'Starszy posterunkowy', multiplier: 0.99 },
  { id: 'sierzant', label: 'Sierżant', multiplier: 1.04 },
  { id: 'st_sierzant', label: 'Starszy sierżant', multiplier: 1.05 },
  { id: 'sierz_sztabowy', label: 'Sierżant sztabowy', multiplier: 1.07 },
  { id: 'ml_aspirant', label: 'Młodszy aspirant', multiplier: 1.08 },
  { id: 'aspirant', label: 'Aspirant', multiplier: 1.09 },
  { id: 'st_aspirant', label: 'Starszy aspirant', multiplier: 1.11 },
  { id: 'asp_sztabowy', label: 'Aspirant sztabowy', multiplier: 1.12 },
  { id: 'podkomisarz', label: 'Podkomisarz', multiplier: 1.14 },
  { id: 'komisarz', label: 'Komisarz', multiplier: 1.15 },
  { id: 'nadkomisarz', label: 'Nadkomisarz', multiplier: 1.16 },
  { id: 'podinspektor', label: 'Podinspektor', multiplier: 1.18 },
  { id: 'ml_inspektor', label: 'Młodszy inspektor', multiplier: 1.2 },
  { id: 'inspektor', label: 'Inspektor', multiplier: 1.23 },
  { id: 'nadinspektor', label: 'Nadinspektor', multiplier: 1.29 },
  { id: 'gen_inspektor', label: 'Generalny inspektor', multiplier: 1.35 },
];

/**
 * Grupy zaszeregowania Policji (orientacyjne mnożniki kwoty bazowej 2026 — wynik zaokrąglany do 10 zł).
 * Gr. 1–2 zweryfikowane z tabel 2026 (kursant ok. 4 330 zł, posterunkowy ok. 4 550 zł).
 */
export const POLICJA_GROUP_OPTIONS: SalaryOption[] = [
  { id: '1', label: 'Gr. 1 — kursant', multiplier: 1.916 },
  { id: '2', label: 'Gr. 2 — policjant po szkoleniu', multiplier: 2.014 },
  { id: '3', label: 'Gr. 3 — referent', multiplier: 2.09 },
  { id: '4', label: 'Gr. 4 — dzielnicowy / kontroler RD', multiplier: 2.18 },
  { id: '5', label: 'Gr. 5 — detektyw / asystent', multiplier: 2.27 },
  { id: '6', label: 'Gr. 6 — specjalista', multiplier: 2.4 },
  { id: '7', label: 'Gr. 7 — kierownik ogniwa', multiplier: 2.55 },
  { id: '8', label: 'Gr. 8 — kierownik referatu / dyżurny', multiplier: 2.75 },
  { id: '9', label: 'Gr. 9 — ekspert / komendant KP', multiplier: 2.95 },
  { id: '10', label: 'Gr. 10 — naczelnik wydziału (KPP)', multiplier: 3.2 },
  { id: '11', label: 'Gr. 11 — zastępca komendanta powiat.', multiplier: 3.5 },
  { id: '12', label: 'Gr. 12 — komendant powiatowy / naczelnik KWP', multiplier: 3.85 },
  { id: '13', label: 'Gr. 13 — zastępca komendanta woj.', multiplier: 4.25 },
  { id: '14', label: 'Gr. 14 — komendant wojewódzki / dyrektor biura', multiplier: 4.7 },
  { id: '15', label: 'Gr. 15 — zastępca Komendanta Głównego', multiplier: 5.15 },
  { id: '16', label: 'Gr. 16 — Komendant Główny Policji', multiplier: 5.65 },
];

/**
 * Oficjalna tabela dodatku za stopień w Straży Granicznej (rozp. MSWiA, 2026).
 * Mnożnik kwoty bazowej 2 259,01 zł, zaokrąglany w górę do 10 groszy.
 */
export const SG_RANK_OPTIONS: SalaryOption[] = [
  { id: 'szeregowy', label: 'Szeregowy SG', multiplier: 0.764 },
  { id: 'st_szeregowy', label: 'Starszy szeregowy SG', multiplier: 0.784 },
  { id: 'kapral', label: 'Kapral SG', multiplier: 0.938 },
  { id: 'plutonowy', label: 'Plutonowy SG', multiplier: 0.968 },
  { id: 'sierzant', label: 'Sierżant SG', multiplier: 0.998 },
  { id: 'st_sierzant', label: 'Starszy sierżant SG', multiplier: 1.028 },
  { id: 'sierz_sztabowy', label: 'Sierżant sztabowy SG', multiplier: 1.048 },
  { id: 'ml_chorazy', label: 'Młodszy chorąży SG', multiplier: 1.078 },
  { id: 'chorazy', label: 'Chorąży SG', multiplier: 1.098 },
  { id: 'st_chorazy', label: 'Starszy chorąży SG', multiplier: 1.118 },
  { id: 'chor_sztabowy', label: 'Chorąży sztabowy SG', multiplier: 1.168 },
  { id: 'st_chor_sztabowy', label: 'Starszy chorąży sztabowy SG', multiplier: 1.198 },
  { id: 'podporucznik', label: 'Podporucznik SG', multiplier: 1.268 },
  { id: 'porucznik', label: 'Porucznik SG', multiplier: 1.318 },
  { id: 'kapitan', label: 'Kapitan SG', multiplier: 1.368 },
  { id: 'major', label: 'Major SG', multiplier: 1.428 },
  { id: 'podpulkownik', label: 'Podpułkownik SG', multiplier: 1.498 },
  { id: 'pulkownik', label: 'Pułkownik SG', multiplier: 1.568 },
  { id: 'gen_brygady', label: 'Generał brygady SG', multiplier: 1.668 },
  { id: 'gen_dywizji', label: 'Generał dywizji SG', multiplier: 1.768 },
];

/**
 * Grupy zaszeregowania Straży Granicznej (kategoria II = przygotowawcza/kontraktowa,
 * kategoria I = służba stała — wyższy mnożnik ok. +0,09).
 */
export const SG_GROUP_OPTIONS: SalaryOption[] = [
  { id: '01', label: 'Gr. 01 — kursant / przygotowawcza', multiplier: 1.864 },
  { id: '02', label: 'Gr. 02 — młodszy strażnik / wartownik', multiplier: 1.98 },
  { id: '03', label: 'Gr. 03 — strażnik graniczny', multiplier: 2.09 },
  { id: '04', label: 'Gr. 04 — kontroler / referent', multiplier: 2.2 },
  { id: '05', label: 'Gr. 05 — starszy kontroler', multiplier: 2.32 },
  { id: '06', label: 'Gr. 06 — specjalista', multiplier: 2.48 },
  { id: '07', label: 'Gr. 07 — kierownik zespołu / grupy', multiplier: 2.68 },
  { id: '08', label: 'Gr. 08 — zastępca komendanta placówki', multiplier: 2.95 },
  { id: '09', label: 'Gr. 09 — komendant placówki SG', multiplier: 3.3 },
  { id: '10', label: 'Gr. 10 — naczelnik wydziału oddziału', multiplier: 3.6 },
  { id: '12', label: 'Gr. 12 — zastępca komendanta oddziału', multiplier: 4.1 },
  { id: '14', label: 'Gr. 14 — komendant oddziału SG', multiplier: 4.7 },
  { id: '19', label: 'Gr. 19 — Komendant Główny SG', multiplier: 5.75 },
];

export const SALARY_REFERENCE_LINKS = [
  {
    label: 'Oficjalny kalkulator Policji (policja.pl)',
    url: 'https://policja.pl/dokumenty/kalkulator/',
  },
  {
    label: 'Kalkulator płac Policji (testywp.pl)',
    url: 'https://testywp.pl/place-policja.php',
  },
  {
    label: 'Kalkulator wynagrodzenia SG (dobrykalkulator.pl)',
    url: 'https://dobrykalkulator.pl/kalkulator-wynagrodzenia-funkcjonariusza-strazy-granicznej/',
  },
];

export interface SalaryFormState {
  baseAmount: number;
  under26: boolean;
  yearsOfService: number;
  housingAllowance: number;
  sg: {
    category: 'przygotowawcza' | 'stala';
    groupId: string;
    rankId: string;
    serviceAllowance: number;
    borderAllowance: number;
    otherAllowance: number;
  };
  pol: {
    groupId: string;
    rankId: string;
    serviceAllowance: number;
    capitalAllowance: number; // dodatek stołeczny (KSP)
    otherAllowance: number; // np. OPP / terenowy
  };
}

export const DEFAULT_SALARY_FORM: SalaryFormState = {
  baseAmount: BASE_AMOUNT_2026,
  under26: true, // użytkownik ma 22 lata
  yearsOfService: 0,
  housingAllowance: 0,
  sg: {
    category: 'przygotowawcza',
    groupId: '01',
    rankId: 'szeregowy',
    serviceAllowance: 598,
    borderAllowance: 0,
    otherAllowance: 0,
  },
  pol: {
    groupId: '1',
    rankId: 'posterunkowy',
    serviceAllowance: 490,
    capitalAllowance: 0,
    otherAllowance: 0,
  },
};
