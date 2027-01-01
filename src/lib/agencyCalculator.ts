import { schedules, type Agency } from '../data/agencyPay';
import type { SalaryFormState } from '../data/salaryTables';
import {
  getSeniorityPercent,
  roundUpTo10Groszy,
  settlePay,
  type Item,
} from './salaryCalculator';

export function calculateAgency(form: SalaryFormState, key: Agency) {
  const p = form.agencies?.[key] ?? {};
  const { groups, ranks } = schedules[key];
  const sop = key === 'sop';
  const group = groups.find((g) => g.id === p.group) ?? groups[0];
  const rank = p.rank && Object.hasOwn(ranks, p.rank) ? p.rank : 'szeregowy';
  const baseSalary = Math.max(
    group.min,
    Math.min(group.max, p.rate ?? group.min),
  );
  const years = p.years ?? form.yearsOfService;
  const percent = sop
    ? getSeniorityPercent(years)
    : years < 2
      ? 0
      : Math.min(35, years);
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
  add('base', sop ? 'Stawka stanowiska' : 'Stawka grupy', baseSalary);
  add('rank', rank, ranks[rank]);
  const seniority = add(
    'years',
    'Wysługa lat',
    roundUpTo10Groszy((baseSalary * percent) / 100),
  );
  const basis = baseSalary + seniority + ranks[rank];
  const serviceMax = Math.floor(basis * 75) / 100;
  const service = Math.min(serviceMax, Math.max(50, p.service ?? 50));
  if (sop) {
    add(
      'special',
      'Dodatek specjalny',
      (basis * (p.specialPercent ?? 1)) / 100,
    );
  } else {
    add('service', 'Dodatek służbowy', service);
    if (p.capital)
      add(
        'capital',
        'Dodatek stołeczny',
        roundUpTo10Groszy(form.baseAmount * 0.315),
      );
  }
  add('other', 'Pozostałe dodatki stałe', p.other ?? 0);
  const fixed =
    Math.round(items.reduce((sum, i) => sum + i.amount, 0) * 100) / 100;
  const longService =
    years >= 15
      ? (Math.min(15, years - 10) * (sop ? basis : baseSalary + seniority)) /
        100
      : 0;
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
  add('home', 'Świadczenie mieszkaniowe', p.home ?? 0, 'free');
  add('uniform', 'Mundurówka', p.uniform ?? 0, 'annualFree');
  return {
    group,
    rank,
    years,
    percent,
    seniority,
    service,
    serviceMax,
    longService,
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
