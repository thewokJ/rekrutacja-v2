import { POLICJA_NORMS, SG_NORMS } from '../data/fitnessNorms';
import type {
  AgeGroup,
  FlexibilityLevel,
  Gender,
  PolicjaScoreBreakdown,
  PolicjaTrialId,
  PolicjaTrialInputs,
  SgScoreBreakdown,
  SgTrialInputs,
} from '../types/app';

export function formatSecondsToMinSec(totalSec: number): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) return '—';
  const mins = Math.floor(totalSec / 60);
  const secs = Math.round(totalSec % 60);
  if (secs === 60) return `${mins + 1}:00`;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function parseMinSecToSeconds(value: string): number | '' {
  const trimmed = value.trim().replace(',', '.');
  if (!trimmed) return '';
  if (trimmed.includes(':')) {
    const [m, s] = trimmed.split(':');
    const mins = Number(m);
    const secs = Number(s);
    if (!Number.isFinite(mins) || !Number.isFinite(secs) || mins < 0 || secs < 0 || secs >= 60) {
      return '';
    }
    return Math.round(mins * 60 + secs);
  }
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= 0 ? num : '';
}

function gradeNumeric(
  value: number | '',
  dst: number,
  db: number,
  bdb: number,
  higherIsBetter: boolean
): 0 | 3 | 4 | 5 {
  if (value === '' || !Number.isFinite(value)) return 0;
  if (higherIsBetter) {
    if (value >= bdb) return 5;
    if (value >= db) return 4;
    if (value >= dst) return 3;
    return 0;
  } else {
    if (value <= bdb) return 5;
    if (value <= db) return 4;
    if (value <= dst) return 3;
    return 0;
  }
}

export function convertSgSumToRecruitmentPoints(sum: number, passed: boolean): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  if (!passed || sum < 15) return 0;
  if (sum === 15) return 1;
  if (sum <= 18) return 2;
  if (sum <= 21) return 3;
  if (sum <= 24) return 4;
  if (sum <= 27) return 5;
  return 6;
}

function gradeFlexibility(level: FlexibilityLevel): 0 | 3 | 4 | 5 {
  if (level === 3) return 5;
  if (level === 2) return 4;
  if (level === 1) return 3;
  return 0;
}

export function scoreSgFitness(
  inputs: SgTrialInputs,
  gender: Gender,
  ageGroup: AgeGroup
): SgScoreBreakdown {
  const norms = SG_NORMS[gender][ageGroup];

  const pompkiGrade = gradeNumeric(
    inputs.pompki,
    norms.pompki.dst,
    norms.pompki.db,
    norms.pompki.bdb,
    true
  );
  const kopertaGrade = gradeNumeric(
    inputs.koperta,
    norms.koperta.dst,
    norms.koperta.db,
    norms.koperta.bdb,
    false
  );
  const skokGrade = gradeNumeric(
    inputs.skok,
    norms.skok.dst,
    norms.skok.db,
    norms.skok.bdb,
    true
  );
  const skretosklonyGrade = gradeNumeric(
    inputs.skretosklony,
    norms.skretosklony.dst,
    norms.skretosklony.db,
    norms.skretosklony.bdb,
    true
  );
  const sklonGrade = gradeFlexibility(inputs.sklon);
  const biegGrade = gradeNumeric(
    inputs.bieg,
    norms.bieg.dst,
    norms.bieg.db,
    norms.bieg.bdb,
    false
  );

  const totalGrades =
    pompkiGrade + kopertaGrade + skokGrade + skretosklonyGrade + sklonGrade + biegGrade;
  const passed = totalGrades >= 15;
  const recruitmentPoints = convertSgSumToRecruitmentPoints(totalGrades, passed);

  const sklonLabels: Record<FlexibilityLevel, string> = {
    0: 'Poniżej normy',
    1: 'Poziom dst',
    2: 'Poziom db',
    3: 'Poziom bdb',
  };

  return {
    trials: {
      pompki: {
        grade: pompkiGrade,
        valueLabel: inputs.pompki === '' ? '—' : `${inputs.pompki} powt.`,
      },
      koperta: {
        grade: kopertaGrade,
        valueLabel: inputs.koperta === '' ? '—' : `${Number(inputs.koperta).toFixed(1).replace('.', ',')} s`,
      },
      skok: {
        grade: skokGrade,
        valueLabel: inputs.skok === '' ? '—' : `${inputs.skok} cm`,
      },
      skretosklony: {
        grade: skretosklonyGrade,
        valueLabel: inputs.skretosklony === '' ? '—' : `${inputs.skretosklony} powt.`,
      },
      sklon: {
        grade: sklonGrade,
        valueLabel: sklonLabels[inputs.sklon],
      },
      bieg: {
        grade: biegGrade,
        valueLabel: inputs.bieg === '' ? '—' : formatSecondsToMinSec(Number(inputs.bieg)),
      },
    },
    totalGrades,
    maxGrades: 30,
    passed,
    recruitmentPoints,
  };
}

function scorePolicjaTrial(trialId: PolicjaTrialId, value: number | ''): { points: number; passed: boolean } {
  if (value === '' || !Number.isFinite(value)) return { points: 0, passed: false };
  const norm = POLICJA_NORMS[trialId];
  for (const t of norm.thresholds) {
    if (norm.higherIsBetter) {
      if (value >= t.min) return { points: t.points, passed: true };
    } else {
      if (value <= t.max) return { points: t.points, passed: true };
    }
  }
  return { points: 0, passed: false };
}

export function scorePolicjaFitness(inputs: PolicjaTrialInputs): PolicjaScoreBreakdown {
  const trialIds: PolicjaTrialId[] = ['pilka', 'brzuszki', 'koperta_pol', 'wahadlowy'];
  const trials = {} as PolicjaScoreBreakdown['trials'];
  const failedTrialIds: PolicjaTrialId[] = [];
  let totalPoints = 0;

  for (const id of trialIds) {
    const val = inputs[id];
    const { points, passed } = scorePolicjaTrial(id, val);
    totalPoints += points;
    if (!passed) failedTrialIds.push(id);

    const unit = POLICJA_NORMS[id].unit;
    let valueLabel = '—';
    if (val !== '' && Number.isFinite(val)) {
      valueLabel =
        id === 'pilka' || id === 'koperta_pol'
          ? `${Number(val).toFixed(1).replace('.', ',')} ${unit}`
          : `${val} ${unit}`;
    }
    trials[id] = { points, passed, valueLabel };
  }

  const passed = failedTrialIds.length === 0 && totalPoints >= 32;

  return {
    trials,
    totalPoints,
    maxPoints: 60,
    passed,
    failedTrialIds,
  };
}
