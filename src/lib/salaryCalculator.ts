import {
  HEALTH_INSURANCE_RATE,
  PIT_RATE_HIGH,
  PIT_RATE_LOW,
  PIT_THRESHOLD_ANNUAL,
  POLICJA_GROUP_OPTIONS,
  POLICJA_RANK_OPTIONS,
  SG_GROUP_OPTIONS,
  SG_RANK_OPTIONS,
  STANDARD_TAX_COST,
  TAX_FREE_MONTHLY_CREDIT,
  UNDER26_EXEMPT_ANNUAL_LIMIT,
  type SalaryFormState,
} from '../data/salaryTables';

export interface SalaryBreakdown {
  baseSalary: number;
  seniorityPercent: number;
  seniorityAllowance: number;
  rankAllowance: number;
  serviceAllowance: number;
  specialAllowance: number;
  otherAllowance: number;
  grossMonthly: number;
  healthInsurance: number;
  pitTax: number;
  netMonthly: number;
  housingAllowance: number;
  totalMonthlyTakeHome: number; // netto + świadczenie mieszkaniowe
  annualNetWith13th: number; // 12 × netto + szacowana 13-tka (bez mieszkaniowego)
}

/** Round to nearest 10 zł (standard MSWiA base salary rounding). */
export function roundTo10Pln(value: number): number {
  return Math.round(value / 10) * 10;
}

/** Round up to 0.10 zł (standard MSWiA rank allowance rounding). */
export function roundUpTo10Groszy(value: number): number {
  return Math.ceil(value * 10 - 1e-9) / 10;
}

/**
 * Uniformed service seniority percentage (wysługa lat):
 * - 0–1 full years: 0%
 * - after 2 years: 2%, then +1% each year up to 20 years (20%)
 * - after 20 years: +2% every 2 years, max 35% at 35 years
 */
export function getSeniorityPercent(years: number): number {
  const y = Math.max(0, Math.floor(years));
  if (y < 2) return 0;
  if (y <= 20) return y;
  if (y >= 35) return 35;
  // 21..34: 20 + 2% every 2 years -> simpler smooth step matching statutory max 35%
  return Math.min(35, 20 + Math.floor((y - 20) / 2) * 2 + (y >= 34 ? 1 : 0));
}

function computeNetFromGross(grossMonthly: number, under26: boolean): {
  healthInsurance: number;
  pitTax: number;
  netMonthly: number;
  annualNetWith13th: number;
} {
  const gross = Math.max(0, grossMonthly);
  const healthInsurance = Math.round(gross * HEALTH_INSURANCE_RATE * 100) / 100;

  let pitTax = 0;
  if (under26) {
    // 0% PIT up to 85 528 zł/rok; excess taxed at 12%
    const annualGross = gross * 12;
    if (annualGross > UNDER26_EXEMPT_ANNUAL_LIMIT) {
      const taxableExcessMonthly = Math.max(0, (annualGross - UNDER26_EXEMPT_ANNUAL_LIMIT) / 12 - STANDARD_TAX_COST);
      pitTax = Math.max(0, Math.round(taxableExcessMonthly * PIT_RATE_LOW - TAX_FREE_MONTHLY_CREDIT));
    }
  } else {
    const taxBase = Math.max(0, Math.round(gross - STANDARD_TAX_COST));
    const annualTaxBase = taxBase * 12;
    if (annualTaxBase <= PIT_THRESHOLD_ANNUAL) {
      pitTax = Math.max(0, Math.round(taxBase * PIT_RATE_LOW - TAX_FREE_MONTHLY_CREDIT));
    } else {
      const monthlyExcess = (annualTaxBase - PIT_THRESHOLD_ANNUAL) / 12;
      const monthlyLow = taxBase - monthlyExcess;
      pitTax = Math.max(
        0,
        Math.round(monthlyLow * PIT_RATE_LOW + monthlyExcess * PIT_RATE_HIGH - TAX_FREE_MONTHLY_CREDIT)
      );
    }
  }

  const netMonthly = Math.round((gross - healthInsurance - pitTax) * 100) / 100;
  // 13th salary approximated as ~1x monthly net (excluding housing allowance)
  const annualNetWith13th = Math.round(netMonthly * 13 * 100) / 100;

  return { healthInsurance, pitTax, netMonthly, annualNetWith13th };
}

export function calculatePoliceSalary(form: SalaryFormState): SalaryBreakdown {
  const base = Math.max(0, form.baseAmount);
  const group = POLICJA_GROUP_OPTIONS.find((g) => g.id === form.pol.groupId) ?? POLICJA_GROUP_OPTIONS[0];
  const rank = POLICJA_RANK_OPTIONS.find((r) => r.id === form.pol.rankId) ?? POLICJA_RANK_OPTIONS[0];

  const baseSalary = roundTo10Pln(base * group.multiplier);
  const seniorityPercent = getSeniorityPercent(form.yearsOfService);
  const seniorityAllowance = Math.round(baseSalary * (seniorityPercent / 100) * 100) / 100;
  const rankAllowance = roundUpTo10Groszy(base * rank.multiplier);
  const serviceAllowance = Math.max(0, form.pol.serviceAllowance);
  const specialAllowance = Math.max(0, form.pol.capitalAllowance);
  const otherAllowance = Math.max(0, form.pol.otherAllowance);
  const housingAllowance = Math.max(0, form.housingAllowance);

  const grossMonthly =
    Math.round(
      (baseSalary +
        seniorityAllowance +
        rankAllowance +
        serviceAllowance +
        specialAllowance +
        otherAllowance) *
        100
    ) / 100;

  const { healthInsurance, pitTax, netMonthly, annualNetWith13th } = computeNetFromGross(
    grossMonthly,
    form.under26
  );

  return {
    baseSalary,
    seniorityPercent,
    seniorityAllowance,
    rankAllowance,
    serviceAllowance,
    specialAllowance,
    otherAllowance,
    grossMonthly,
    healthInsurance,
    pitTax,
    netMonthly,
    housingAllowance,
    totalMonthlyTakeHome: Math.round((netMonthly + housingAllowance) * 100) / 100,
    annualNetWith13th,
  };
}

export function calculateSgSalary(form: SalaryFormState): SalaryBreakdown {
  const base = Math.max(0, form.baseAmount);
  const group = SG_GROUP_OPTIONS.find((g) => g.id === form.sg.groupId) ?? SG_GROUP_OPTIONS[0];
  const rank = SG_RANK_OPTIONS.find((r) => r.id === form.sg.rankId) ?? SG_RANK_OPTIONS[0];

  // Category I (służba stała) carries a slightly higher multiplier than Category II (przygotowawcza/kontraktowa)
  const categoryBoost = form.sg.category === 'stala' ? 0.09 : 0;
  const baseSalary = roundTo10Pln(base * (group.multiplier + categoryBoost));
  const seniorityPercent = getSeniorityPercent(form.yearsOfService);
  const seniorityAllowance = Math.round(baseSalary * (seniorityPercent / 100) * 100) / 100;
  const rankAllowance = roundUpTo10Groszy(base * rank.multiplier);
  const serviceAllowance = Math.max(0, form.sg.serviceAllowance);
  const specialAllowance = Math.max(0, form.sg.borderAllowance);
  const otherAllowance = Math.max(0, form.sg.otherAllowance);
  const housingAllowance = Math.max(0, form.housingAllowance);

  const grossMonthly =
    Math.round(
      (baseSalary +
        seniorityAllowance +
        rankAllowance +
        serviceAllowance +
        specialAllowance +
        otherAllowance) *
        100
    ) / 100;

  const { healthInsurance, pitTax, netMonthly, annualNetWith13th } = computeNetFromGross(
    grossMonthly,
    form.under26
  );

  return {
    baseSalary,
    seniorityPercent,
    seniorityAllowance,
    rankAllowance,
    serviceAllowance,
    specialAllowance,
    otherAllowance,
    grossMonthly,
    healthInsurance,
    pitTax,
    netMonthly,
    housingAllowance,
    totalMonthlyTakeHome: Math.round((netMonthly + housingAllowance) * 100) / 100,
    annualNetWith13th,
  };
}

export function formatPln(amount: number): string {
  return `${amount.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} zł`;
}
