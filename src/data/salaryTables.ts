import type { Agency, AgencyProfile } from './agencyPay';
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

// Dz.U. 2023 poz. 385 i 2024 poz. 809. Kolumny A–D.
export const policeGroups: Record<string, number[]> = {
  '16': [5.658, 0, 0, 0],
  '15': [5.046, 0, 0, 0],
  '14a': [3.754, 3.704, 3.654, 0],
  '14': [3.69, 3.64, 3.591, 0],
  '13a': [3.567, 3.524, 3.477, 3.427],
  '13': [3.524, 3.477, 3.427, 3.384],
  '12': [3.34, 3.296, 3.246, 3.202],
  '11': [3.133, 3.083, 3.041, 2.991],
  '10': [2.955, 2.905, 2.855, 2.81],
  '9': [2.737, 2.69, 2.641, 2.591],
  '8': [2.542, 2.492, 2.442, 2.396],
  '7': [0, 0, 0, 2.352],
  '6': [0, 0, 0, 2.3],
  '5': [0, 0, 0, 2.168],
  '4': [0, 0, 0, 2.077],
  '3': [0, 0, 0, 2.031],
  '2': [0, 0, 0, 2.014],
  '1': [0, 0, 0, 1.915],
};
export const POLICJA_GROUP_OPTIONS = Object.keys(policeGroups)
  .sort((a, b) => a.localeCompare(b, 'pl', { numeric: true }))
  .map((id) => ({
    id,
    label:
      'Gr. ' +
      id +
      (id === '1' ? ' — kursant' : id === '2' ? ' — policjant' : ''),
  }));

/**
 * Oficjalna tabela dodatku za stopień w Straży Granicznej (rozp. MSWiA, 2026).
 * Mnożnik kwoty bazowej 2 259,01 zł, zaokrąglany w górę do 10 groszy.
 */
export const SG_RANK_OPTIONS: SalaryOption[] = [
  { id: 'szeregowy', label: 'Szeregowy SG', multiplier: 0.764 },
  { id: 'st_szeregowy', label: 'Starszy szeregowy SG', multiplier: 0.784 },
  { id: 'kapral', label: 'Kapral SG', multiplier: 0.938 },
  { id: 'st_kapral', label: 'Starszy kapral SG', multiplier: 0.948 },
  { id: 'plutonowy', label: 'Plutonowy SG', multiplier: 0.968 },
  { id: 'st_plut', label: 'Starszy plutonowy SG', multiplier: 0.978 },
  { id: 'sierzant', label: 'Sierżant SG', multiplier: 0.998 },
  { id: 'st_sierzant', label: 'Starszy sierżant SG', multiplier: 1.018 },
  { id: 'sierz_sztabowy', label: 'Sierżant sztabowy SG', multiplier: 1.038 },
  {
    id: 'st_sierz_szt',
    label: 'Starszy sierżant sztabowy SG',
    multiplier: 1.058,
  },
  { id: 'ml_chorazy', label: 'Młodszy chorąży SG', multiplier: 1.078 },
  { id: 'chorazy', label: 'Chorąży SG', multiplier: 1.098 },
  { id: 'st_chorazy', label: 'Starszy chorąży SG', multiplier: 1.118 },
  {
    id: 'ml_chor_szt',
    label: 'Młodszy chorąży sztabowy SG',
    multiplier: 1.138,
  },
  { id: 'chor_sztabowy', label: 'Chorąży sztabowy SG', multiplier: 1.168 },
  {
    id: 'st_chor_sztabowy',
    label: 'Starszy chorąży sztabowy SG',
    multiplier: 1.198,
  },
  { id: 'podporucznik', label: 'Podporucznik SG', multiplier: 1.268 },
  { id: 'porucznik', label: 'Porucznik SG', multiplier: 1.318 },
  { id: 'kapitan', label: 'Kapitan SG', multiplier: 1.368 },
  { id: 'major', label: 'Major SG', multiplier: 1.418 },
  { id: 'podpulkownik', label: 'Podpułkownik SG', multiplier: 1.468 },
  { id: 'pulkownik', label: 'Pułkownik SG', multiplier: 1.518 },
  { id: 'gen_brygady', label: 'Generał brygady SG', multiplier: 1.618 },
  { id: 'gen_dywizji', label: 'Generał dywizji SG', multiplier: 1.718 },
];

// Dz.U. 2025 poz. 1455, zał. 1. Kategorie I i II.
export const SG_GROUP_OPTIONS = [
  { id: '01', label: 'Gr. 01', permanent: 1.862, multiplier: 1.862 },
  { id: '02', label: 'Gr. 02', permanent: 1.946, multiplier: 1.887 },
  { id: '03', label: 'Gr. 03', permanent: 2.001, multiplier: 1.951 },
  { id: '04', label: 'Gr. 04', permanent: 2.029, multiplier: 1.984 },
  { id: '05', label: 'Gr. 05', permanent: 2.116, multiplier: 2.066 },
  { id: '06', label: 'Gr. 06', permanent: 2.15, multiplier: 2.106 },
  { id: '07', label: 'Gr. 07', permanent: 2.238, multiplier: 2.194 },
  { id: '08', label: 'Gr. 08', permanent: 2.269, multiplier: 2.219 },
  { id: '09', label: 'Gr. 09', permanent: 2.319, multiplier: 2.269 },
  { id: '10', label: 'Gr. 10', permanent: 2.351, multiplier: 2.313 },
  { id: '11', label: 'Gr. 11', permanent: 2.401, multiplier: 2.351 },
  { id: '12', label: 'Gr. 12', permanent: 2.433, multiplier: 2.382 },
  { id: '13', label: 'Gr. 13', permanent: 2.623, multiplier: 2.532 },
  { id: '14', label: 'Gr. 14', permanent: 2.662, multiplier: 2.562 },
  { id: '15', label: 'Gr. 15', permanent: 2.912, multiplier: 2.832 },
  { id: '16', label: 'Gr. 16', permanent: 3.212, multiplier: 3.132 },
  { id: '17', label: 'Gr. 17', permanent: 3.512, multiplier: 3.432 },
  { id: '18', label: 'Gr. 18', permanent: 5.112, multiplier: 0 },
  { id: '19', label: 'Gr. 19', permanent: 5.712, multiplier: 0 },
];
export const laws = [
  ['PIT', '2026/592'],
  ['Zdrowotna', '2025/1461'],
  ['Budżet 2026', '2026/62'],
  ['SG', '2026/367'],
  ['Policja', '2026/1781'],
  ['Mieszkanie SG', '2025/1430'],
  ['Mieszkanie Policja', '2025/1451'],
  ['Mundur SG', '2016/423'],
  ['Kontrakt SG', '2025/880'],
  ['Mundur Policja', '2024/1963'],
  ['Wypoczynek SG', '2025/84'],
  ['Wypoczynek Policja', '2008/1447'],
  ['Grupy SG', '2025/1455'],
  ['Dodatki SG', '2025/1494'],
  ['Zmiana SG', '2026/361'],
  ['Grupy Policja', '2023/385'],
  ['Kursant', '2024/809'],
  ['Stopnie Policja', '2024/446'],
  ['Stołeczny', '2023/376'],
  ['Instruktorski', '2015/1236'],
  ['OPP', '2020/1988'],
  ['Zwierzęta', '2022/106'],
];
export type Force = 'sg' | 'pol';
export type Extra = {
  name: string;
  amount: number;
  monthly: boolean;
  net: boolean;
};
export interface Benefits {
  county?: string;
  quarters?: boolean;
  months?: number;
  people?: number;
  hours?: number;
  years?: number;
  young?: boolean;
  permanent?: boolean;
  female?: boolean;
  uniform?: string;
  column?: number;
  trainerRate?: number;
  fieldDays?: number;
  airRate?: number;
  dogs?: number;
  horses?: number;
  enabled?: Record<string, boolean>;
  overrides?: Record<string, number>;
  extras?: Extra[];
}
export interface SalaryFormState {
  career?: import('../lib/career').Career;
  comparison?: {
    county: string;
    young: boolean;
    years: number;
    amounts?: Partial<Record<Force | Agency, number>>;
  };
  agencies?: Partial<Record<Agency, AgencyProfile>>;
  baseAmount: number;
  under26: boolean;
  yearsOfService: number;
  housingAllowance: number;
  benefits?: Partial<Record<Force, Benefits>>;
  sg: {
    category: 'przygotowawcza' | 'stala' | 'kontraktowa';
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
