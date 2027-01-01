import {
  NWOSG_BENCHMARK_2026_12_18,
  POLICJA_POINTS_CONFIG,
  SG_POINTS_CONFIG,
} from '../data/rankingRules';
import type { RankingProfile } from '../types/app';

export interface RankingBreakdownItem {
  label: string;
  points: number;
  max: number;
}

export interface SgRankingResult {
  total: number;
  max: number;
  breakdown: RankingBreakdownItem[];
  nwosgStatus: 'strong' | 'competitive' | 'below';
  suggestions: string[];
}

export interface PolicjaRankingResult {
  total: number;
  max: number;
  breakdown: RankingBreakdownItem[];
  suggestions: string[];
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function scoreSgRanking(
  profile: RankingProfile,
  tsfRecruitmentPoints: number
): SgRankingResult {
  const sg = profile.sg;
  const knowledge = clamp(sg.knowledgeScore, 0, SG_POINTS_CONFIG.knowledgeMax);
  const interview = clamp(sg.interviewEstimate, 0, SG_POINTS_CONFIG.interviewMax);
  const tsf = clamp(tsfRecruitmentPoints, 0, SG_POINTS_CONFIG.tsfMax);
  const edu = SG_POINTS_CONFIG.education[sg.education];
  const lang = SG_POINTS_CONFIG.foreignLang[sg.foreignLang];
  const license = SG_POINTS_CONFIG.drivingLicense[sg.drivingLicense];
  const rescue = sg.rescueOrFirstAid ? SG_POINTS_CONFIG.bonuses.rescueOrFirstAid.points : 0;
  const instructor = sg.instructorOrSport ? SG_POINTS_CONFIG.bonuses.instructorOrSport.points : 0;
  const military = sg.militaryOrWot ? SG_POINTS_CONFIG.bonuses.militaryOrWot.points : 0;

  const breakdown: RankingBreakdownItem[] = [
    { label: 'Test wiedzy SG (10 pytań)', points: knowledge, max: SG_POINTS_CONFIG.knowledgeMax },
    { label: 'Rozmowa kwalifikacyjna (szac.)', points: interview, max: SG_POINTS_CONFIG.interviewMax },
    { label: 'Test sprawności fizycznej (TSF)', points: tsf, max: SG_POINTS_CONFIG.tsfMax },
    { label: `Wykształcenie: ${edu.label}`, points: edu.points, max: edu.max },
    { label: `Język obcy: ${lang.label}`, points: lang.points, max: lang.max },
    { label: `Prawo jazdy: ${license.label}`, points: license.points, max: license.max },
    {
      label: SG_POINTS_CONFIG.bonuses.rescueOrFirstAid.label,
      points: rescue,
      max: SG_POINTS_CONFIG.bonuses.rescueOrFirstAid.points,
    },
    {
      label: SG_POINTS_CONFIG.bonuses.instructorOrSport.label,
      points: instructor,
      max: SG_POINTS_CONFIG.bonuses.instructorOrSport.points,
    },
    {
      label: SG_POINTS_CONFIG.bonuses.militaryOrWot.label,
      points: military,
      max: SG_POINTS_CONFIG.bonuses.militaryOrWot.points,
    },
  ];

  const total = breakdown.reduce((sum, item) => sum + item.points, 0);
  const max = breakdown.reduce((sum, item) => sum + item.max, 0);

  let nwosgStatus: SgRankingResult['nwosgStatus'] = 'below';
  if (total >= 34) {
    nwosgStatus = 'strong';
  } else if (total >= NWOSG_BENCHMARK_2026_12_18.minScore) {
    nwosgStatus = 'competitive';
  }

  const suggestions: string[] = [];
  if (knowledge < 9) {
    suggestions.push('Podnieś wynik testu wiedzy SG do 9–10/10 — najszybszy pewny zysk punktowy.');
  }
  if (tsf < 5) {
    suggestions.push('Popraw najsłabsze próby TSF SG — przeskok z 3 na 5–6 pkt daje dużą przewagę na liście.');
  }
  if (sg.foreignLang !== 'b2_plus') {
    suggestions.push('Udokumentuj język obcy na poziomie B2+ lub dobry wynik matury rozszerzonej.');
  }
  if (sg.drivingLicense === 'none' || sg.drivingLicense === 'b') {
    suggestions.push('Rozważ uzyskanie kat. A+B lub C, aby dopisać punkt za uprawnienia kierowcy.');
  }
  if (interview < 24) {
    suggestions.push('Przećwicz odpowiedzi w symulatorze rozmowy — to największa pula punktów w SG.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Bardzo mocny profil — utrzymuj formę TSF i dopilnuj kompletu dokumentów przed terminem.');
  }

  return {
    total,
    max,
    breakdown,
    nwosgStatus,
    suggestions: suggestions.slice(0, 4),
  };
}

export function scorePolicjaRanking(profile: RankingProfile): PolicjaRankingResult {
  const pol = profile.pol;
  const knowledge = clamp(pol.knowledgeScore, 0, POLICJA_POINTS_CONFIG.knowledgeMax);
  const edu = POLICJA_POINTS_CONFIG.education[pol.education];
  const license = POLICJA_POINTS_CONFIG.drivingLicense[pol.drivingLicense];
  const rescue = pol.rescueOrFirstAid ? POLICJA_POINTS_CONFIG.bonuses.rescueOrFirstAid.points : 0;
  const instructor = pol.instructorOrSport ? POLICJA_POINTS_CONFIG.bonuses.instructorOrSport.points : 0;
  const martial = pol.martialArtsOrShoot ? POLICJA_POINTS_CONFIG.bonuses.martialArtsOrShoot.points : 0;

  const breakdown: RankingBreakdownItem[] = [
    { label: 'Test wiedzy Policji (40 pytań)', points: knowledge, max: POLICJA_POINTS_CONFIG.knowledgeMax },
    { label: `Wykształcenie: ${edu.label}`, points: edu.points, max: edu.max },
    { label: `Prawo jazdy: ${license.label}`, points: license.points, max: license.max },
    {
      label: POLICJA_POINTS_CONFIG.bonuses.rescueOrFirstAid.label,
      points: rescue,
      max: POLICJA_POINTS_CONFIG.bonuses.rescueOrFirstAid.points,
    },
    {
      label: POLICJA_POINTS_CONFIG.bonuses.instructorOrSport.label,
      points: instructor,
      max: POLICJA_POINTS_CONFIG.bonuses.instructorOrSport.points,
    },
    {
      label: POLICJA_POINTS_CONFIG.bonuses.martialArtsOrShoot.label,
      points: martial,
      max: POLICJA_POINTS_CONFIG.bonuses.martialArtsOrShoot.points,
    },
  ];

  const total = breakdown.reduce((sum, item) => sum + item.points, 0);
  const max = breakdown.reduce((sum, item) => sum + item.max, 0);

  const suggestions: string[] = [];
  if (knowledge < 32) {
    suggestions.push('Ćwicz oficjalne trzony pytań Akademii Policji 2025 — celuj w minimum 32–36/40 pkt.');
  }
  if (pol.drivingLicense === 'none') {
    suggestions.push('Prawo jazdy kat. A, C lub C+E daje +5 pkt preferencyjnych (Dz.U. 2025 poz. 248).');
  }
  if (!pol.rescueOrFirstAid) {
    suggestions.push('Kwalifikacje ratownika / ratownika medycznego dają +6 pkt w rekrutacji do Policji.');
  }
  if (!pol.martialArtsOrShoot && !pol.instructorOrSport) {
    suggestions.push('Uprawnienia instruktorskie (sporty walki, strzelectwo, ratownictwo) dają +4 pkt.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Świetna pula preferencyjna — pamiętaj, że TSF (max 60 pkt) i rozmowa (max 60 pkt) liczą się osobno.');
  }

  return {
    total,
    max,
    breakdown,
    suggestions: suggestions.slice(0, 4),
  };
}
