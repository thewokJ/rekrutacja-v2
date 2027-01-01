import {
  PIT_RATE_LOW,
  PIT_RATE_HIGH,
  TAX_FREE_MONTHLY_CREDIT,
  DEFAULT_SALARY_FORM as defaults,
  SG_RANK_OPTIONS,
  POLICJA_RANK_OPTIONS,
} from '../data/salaryTables';
import { WARSAW } from '../data/housing';
import { calculate, annualTax } from './salaryCalculator';
import { calculateAgency } from './agencyCalculator';
import { serviceStudyPreset } from './studyPresets';

export const services = ['sg', 'pol', 'sop'] as const;
export type Service = (typeof services)[number];
export const names = { sg: 'SG', pol: 'Policja', sop: 'SOP' };
export const colors = { sg: '#16b885', pol: '#629bff', sop: '#e7a233' };
export const costs = {
  rent: 'Najem',
  bills: 'Rachunki',
  food: 'Jedzenie',
  travel: 'Transport',
  other: 'Pozostałe',
};
export const initialCareer = {
  age: 22,
  county: WARSAW,
  housing: true,
  studies: false,
  degree: 0,
  promotions: false,
  delay: 0,
  retirement: 25,
  rent: 0,
  bills: 0,
  food: 0,
  travel: 0,
  other: 0,
};
export type Career = typeof initialCareer;
// Illustrative assignments, not a promotion timetable.
const paths: Record<Service, [number, string, string][]> = {
  sg: [
    [0, '01', 'szeregowy'],
    [1, '02', 'kapral'],
    [5, '03', 'plutonowy'],
    [10, '04', 'sierzant'],
    [15, '05', 'ml_chorazy'],
  ],
  pol: [
    [0, '1', 'posterunkowy'],
    [1, '2', 'posterunkowy'],
    [5, '3', 'sierzant'],
    [10, '4', 'ml_aspirant'],
    [15, '5', 'aspirant'],
  ],
  sop: [
    [0, '15', 'szeregowy'],
    [1, '14', 'starszy szeregowy'],
    [5, '13', 'sierżant'],
    [10, '12', 'młodszy chorąży'],
    [15, '12', 'chorąży'],
  ],
};
export function careerYear(c: Career, key: Service, year: number) {
  const school = c.studies && key !== 'sop';
  const duration = school ? (key === 'sg' ? 3 : 4) : 1;
  const training = year < duration;
  const young = c.age + year < 26;
  const home = c.housing && !training;
  const [, group, rank] = paths[key]
    .filter(([at]) =>
      at <= 1 ? at <= year : c.promotions && year >= at + c.delay,
    )
    .at(-1)!;
  const years = year + (key === 'sop' ? c.degree : 0);
  const preset =
    key !== 'sop' && school
      ? serviceStudyPreset(defaults, key, training ? 'student' : 'graduate')
      : defaults;
  const benefits = {
    years,
    young,
    county: c.county,
    permanent: year >= 3,
    quarters: training,
    enabled: { home, long: year >= 15 },
  };
  const form = {
    ...defaults,
    benefits: { [key]: benefits },
    agencies: {
      sop: {
        years,
        young,
        county: c.county,
        group,
        rank,
        homeEnabled: home,
        longService: year >= 15,
      },
    },
  };
  const fields =
    key === 'sop'
      ? null
      : school
        ? preset[key]
        : { ...defaults[key], groupId: group, rankId: rank };
  const pay =
    key === 'sop'
      ? calculateAgency(form, key, year)
      : calculate(
          {
            ...form,
            [key]: {
              ...fields,
              category: year >= 3 ? 'stala' : 'przygotowawcza',
              serviceAllowance: school
                ? preset[key].serviceAllowance
                : key === 'pol'
                  ? training
                    ? 0
                    : 490
                  : training
                    ? 598
                    : 650,
            },
          },
          key,
        );
  const title = fields
    ? (key === 'sg' ? SG_RANK_OPTIONS : POLICJA_RANK_OPTIONS).find(
        (v) => v.id === fields.rankId,
      )!.label
    : rank;
  const fixed = pay.items
    .filter((i) => i.kind === 'fixed' && i !== pay.skipped)
    .reduce((sum, i) => sum + i.amount, 0);
  return {
    year,
    age: c.age + year,
    training,
    young,
    group: fields?.groupId ?? group,
    title,
    monthly: pay.totalMonthlyTakeHome,
    gross: pay.grossMonthly,
    health: pay.healthInsurance,
    bonus: pay.annualGross,
    annual: pay.annual,
    home: pay.housingAllowance,
    pensionBase: fixed + pay.annualGross / 12,
    excess: pay.tax.excess,
  };
}
export function forecast(c: Career) {
  return Array.from({ length: 36 }, (_, year) => ({
    year,
    sg: careerYear(c, 'sg', year),
    pol: careerYear(c, 'pol', year),
    sop: careerYear(c, 'sop', year),
  }));
}
export type Projection = ReturnType<typeof forecast>;
export function pension(rows: Projection, key: Service, years: number) {
  const percent = years < 25 ? 0 : Math.min(75, 60 + (years - 25) * 3);
  const base =
    rows
      .slice(Math.max(0, years - 10), years)
      .reduce((sum, r) => sum + r[key].pensionBase, 0) / 10;
  return { percent, base, gross: (base * percent) / 100 };
}
export function total(rows: Projection, key: Service, years: number) {
  return rows.slice(0, years).reduce((sum, r) => sum + r[key].annual, 0);
}

// Illustrative payment dates. Allocate the annual tax credit over elapsed months.
export function paymentCalendar(
  row: ReturnType<typeof careerYear>,
  bonusMonth = 3,
  uniform = 0,
  uniformMonth = 4,
) {
  let paid = 0;
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const gross = row.gross * month + (month >= bonusMonth ? row.bonus : 0);
    const tax = annualTax(Math.round(gross * 100) / 100, month, row.young);
    const due = Math.max(
      0,
      Math.round(
        (tax.base - tax.excess) * PIT_RATE_LOW +
          tax.excess * PIT_RATE_HIGH -
          month * TAX_FREE_MONTHLY_CREDIT,
      ),
    );
    const pit = due - paid;
    paid = due;
    const bonus = month === bonusMonth ? row.bonus : 0;
    const clothing = month === uniformMonth ? uniform : 0;
    return {
      month,
      bonus,
      clothing,
      pit,
      excess: tax.excess,
      net:
        Math.round(
          (row.gross + row.home + bonus + clothing - row.health - pit) * 100,
        ) / 100,
    };
  });
}
