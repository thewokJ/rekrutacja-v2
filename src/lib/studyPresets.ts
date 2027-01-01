import { WARSAW } from '../data/housing';
import {
  DEFAULT_SALARY_FORM as defaults,
  type Force,
  type SalaryFormState,
} from '../data/salaryTables';
import {
  floorFor,
  jobs,
  payDefaults,
  type City,
  type Pay,
} from '../municipal/model';

export const studyLabels = {
  student: 'W trakcie studiów',
  graduate: 'Po ukończonych studiach',
};
export type Stage = keyof typeof studyLabels;

// Illustrative appointments for the uniformed programmes shown in Studies.
export function serviceStudyPreset(
  form: SalaryFormState,
  key: Force,
  stage: Stage,
): SalaryFormState {
  const graduate = stage === 'graduate';
  const sg = key === 'sg';
  const fields = sg
    ? {
        ...defaults.sg,
        ...(graduate
          ? {
              category: 'stala' as const,
              groupId: '05',
              rankId: 'ml_chorazy',
              serviceAllowance: 800,
            }
          : {}),
      }
    : {
        ...defaults.pol,
        ...(graduate
          ? {
              groupId: '6',
              rankId: 'podkomisarz',
            }
          : { serviceAllowance: 0 }),
      };
  return {
    ...form,
    [key]: fields,
    benefits: {
      ...form.benefits,
      [key]: {
        young: form.benefits?.[key]?.young ?? form.under26,
        years: graduate ? (sg ? 3 : 4) : 0,
        permanent: graduate,
        quarters: !graduate,
        county: WARSAW,
        enabled: { home: graduate },
      },
    },
  };
}

export function cityStudyPreset(city: City, current: Pay, stage: Stage): Pay {
  const p = payDefaults(city);
  // No service credit for a civilian degree. Use the same salary scale across cities.
  const job = jobs.indexOf(
    stage === 'student' ? 'Aplikant' : 'Młodszy inspektor',
  );
  return {
    ...p,
    job,
    base: Math.max(4950, floorFor(city, job)),
    young: current.young,
    ppk: current.ppk,
  };
}
