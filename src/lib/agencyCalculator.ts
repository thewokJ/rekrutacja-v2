import { counties, housingCounty } from '../data/housing';
import { schedules, type Agency } from '../data/agencyPay';
import type { SalaryFormState } from '../data/salaryTables';
import {
  getSeniorityPercent,
  roundUpTo10Groszy,
  settlePay,
  type Item,
} from './salaryCalculator';

export function calculateAgency(
  form: SalaryFormState,
  key: Agency,
  serviceYears?: number,
) {
  const p = form.agencies?.[key] ?? {};
  const { groups, ranks } = schedules[key];
  const group = groups.find((g) => g.id === p.group) ?? groups[0];
  const rank = p.rank && Object.hasOwn(ranks, p.rank) ? p.rank : 'szeregowy';
  const baseSalary = group.salary;
  const years = p.years ?? form.yearsOfService;
  const percent = getSeniorityPercent(years);
  const items: Item[] = [];
  function add(
    id: string,
    name: string,
    value: number,
    kind: Item['kind'] = 'fixed',
  ) {
    const amount = Math.round(Math.max(0, value) * 100) / 100;
    items.push({
      id,
      name,
      amount,
      auto: amount,
      kind,
      hint: '',
      blocked: false,
      on: amount > 0,
    });
    return amount;
  }
  add('base', 'Stawka stanowiska', baseSalary);
  add('rank', rank, ranks[rank]);
  const seniority = add(
    'years',
    'Wysługa lat',
    roundUpTo10Groszy((baseSalary * percent) / 100),
  );
  const basis = baseSalary + seniority + ranks[rank];
  add('special', 'Dodatek specjalny', (basis * (p.specialPercent ?? 1)) / 100);
  add('other', 'Pozostałe dodatki stałe', p.other ?? 0);
  const fixed =
    Math.round(items.reduce((sum, i) => sum + i.amount, 0) * 100) / 100;
  const service = Math.floor(serviceYears ?? years);
  const longService =
    service >= 15 ? (Math.min(15, service - 10) * basis) / 100 : 0;
  add(
    'long',
    'Świadczenie za długoletnią służbę',
    p.longService === false ? 0 : longService,
    'benefit',
  );
  const thirteenth = add(
    '13',
    'Trzynastka',
    p.thirteenth === false ? 0 : fixed,
    'annual',
  );
  add('reward', 'Inne nagrody', p.reward ?? 0, 'annual');
  const county = housingCounty(p.county, p.home);
  const homeRate = counties.find((c) => c[0] === county)?.[2] ?? 0;
  const housingAllowance = add(
    'home',
    'Świadczenie mieszkaniowe',
    p.homeEnabled === false ? 0 : (p.home ?? homeRate),
    'free',
  );
  add('uniform', 'Mundurówka', p.uniform ?? 0, 'annualFree');
  return {
    group,
    rank,
    years,
    percent,
    seniority,
    longService,
    housingAllowance,
    ...settlePay({
      items,
      months: 12,
      young: p.young ?? form.under26,
      fixed,
      baseSalary,
      thirteenth,
    }),
  };
}
