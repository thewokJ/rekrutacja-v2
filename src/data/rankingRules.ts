import type { RankingProfile } from '../types/app';

export interface RankingBenchmark {
  label: string;
  qualifiedCount: number;
  minScore: number;
  maxScore: number;
  marchSlots: number;
  dateIso: string;
  note: string;
}

export const NWOSG_BENCHMARK_2026_12_18: RankingBenchmark = {
  label: 'NwOSG (lista z 18.12.2026)',
  qualifiedCount: 41,
  minScore: 26,
  maxScore: 40,
  marchSlots: 35,
  dateIso: '2026-12-18',
  note: 'Opublikowana lista zakwalifikowanych: 41 kandydatów z wynikami 26–40 pkt przy limicie 35 miejsc na przyjęcie marcowe 2027.',
};

export const SG_POINTS_CONFIG = {
  knowledgeMax: 10, // oficjalny test wiedzy SG: 10 pytań
  interviewMax: 30, // standardowa rozmowa kwalifikacyjna SG (rozp. MSWiA z 2025 r.)
  tsfMax: 6, // potwierdzone: 1–6 pkt za TSF SG
  education: {
    srednie: { label: 'Średnie / branżowe', points: 0, max: 3 },
    wyzsze_inne: { label: 'Wyższe (lic./inż. lub mgr inny kierunek)', points: 2, max: 3 },
    wyzsze_kierunkowe: { label: 'Wyższe kierunkowe (prawo, IT, telekom., geod.)', points: 3, max: 3 },
  },
  foreignLang: {
    none: { label: 'Brak certyfikatu / podstawy', points: 0, max: 6 },
    b1: { label: 'Język obcy B1 / matura podst. (orient.)', points: 2, max: 6 },
    b2_plus: { label: 'Język obcy B2+ / matura rozsz. / filologia (orient.)', points: 5, max: 6 },
  },
  drivingLicense: {
    none: { label: 'Brak dodatkowych kategorii', points: 0, max: 1 },
    b: { label: 'Kat. B (orient. jako podstawa)', points: 0, max: 1 },
    a_b: { label: 'Kat. A + B łącznie', points: 1, max: 1 },
    c_d: { label: 'Kat. C / C+E (lub wyższe)', points: 1, max: 1 },
  },
  bonuses: {
    rescueOrFirstAid: { label: 'Ratownik medyczny / pielęgniarka systemu', points: 3 },
    instructorOrSport: { label: 'Uprawnienia instruktora / sportowe (orient.)', points: 2 },
    militaryOrWot: { label: 'Służba wojskowa / WOT (orient.)', points: 2 },
  },
} as const;

export const POLICJA_POINTS_CONFIG = {
  knowledgeMax: 40, // oficjalny test wiedzy Policji: 40 pytań
  education: {
    srednie: { label: 'Średnie / średnie branżowe', points: 0, max: 10 },
    wyzsze_inne: { label: 'Wyższe I st. (lic./inż.) / klasa policyjna', points: 7, max: 10 },
    wyzsze_kierunkowe: { label: 'Magister / mgr inż. (pozostałe kierunki)', points: 8, max: 10 },
    wyzsze_rat_prawo: { label: 'Wyższe informatyczne (lub wskazane kierunki)', points: 10, max: 10 },
  },
  drivingLicense: {
    none: { label: 'Brak / wyłącznie kat. B', points: 0, max: 5 },
    a: { label: 'Prawo jazdy kat. A', points: 5, max: 5 },
    c: { label: 'Prawo jazdy kat. C / C+E', points: 5, max: 5 },
    d: { label: 'Prawo jazdy kat. D (orient. / zweryfikuj)', points: 5, max: 5 },
  },
  bonuses: {
    rescueOrFirstAid: { label: 'Ratownik / ratownik medyczny / pielęgniarka systemu', points: 6 },
    instructorOrSport: { label: 'Instruktor / uprawnienia ratownictwa lub sportowe', points: 4 },
    martialArtsOrShoot: { label: 'Instruktor sportów walki lub strzelectwa sportowego', points: 4 },
  },
} as const;

export const RANKING_DISCLAIMER =
  'Kalkulator ma charakter orientacyjny. W SG oficjalny próg TSF to 1–6 pkt, test wiedzy 0–10 pkt i rozmowa do 30 pkt (punktacja preferencyjna za wykształcenie/język/prawo jazdy/ratownictwo wg rozp. MSWiA 2025; pozycje „orient.” mogą różnić się w zależności od trybu i oddziału). W Policji preferencje wynikają z Dz.U. 2025 poz. 248 (TSF 0–60 pkt i rozmowa 0–60 pkt liczone są osobno). Zawsze zweryfikuj aktualną punktację na stronie wybranej jednostki.';

export const DEFAULT_RANKING_PROFILE: RankingProfile = {
  sg: {
    knowledgeScore: 8,
    education: 'srednie',
    foreignLang: 'b1',
    drivingLicense: 'b',
    rescueOrFirstAid: false,
    instructorOrSport: false,
    militaryOrWot: false,
    interviewEstimate: 22,
  },
  pol: {
    knowledgeScore: 28,
    education: 'srednie',
    drivingLicense: 'none',
    rescueOrFirstAid: false,
    instructorOrSport: false,
    martialArtsOrShoot: false,
  },
};
