import {
  HEALTH_INSURANCE_RATE,
  PIT_RATE_HIGH,
  PIT_RATE_LOW,
  PIT_THRESHOLD_ANNUAL as threshold,
  POLICJA_RANK_OPTIONS,
  SG_GROUP_OPTIONS,
  SG_RANK_OPTIONS,
  STANDARD_TAX_COST,
  TAX_FREE_MONTHLY_CREDIT,
  UNDER26_EXEMPT_ANNUAL_LIMIT as limit,
  policeGroups,
  type SalaryFormState,
  type Extra,
  type Force,
} from '../data/salaryTables';
import { counties, housingCounty } from '../data/housing';

const money = (n: number) => Math.round((n + Number.EPSILON * n) * 100) / 100;
const positive = (n: number) => (Number.isFinite(n) ? Math.max(n, 0) : 0);
export const roundTo10Pln = (n: number) => Math.round(n / 10) * 10;
export const roundUpTo10Groszy = (n: number) => Math.ceil(n * 10 - 1e-9) / 10;
export function getSeniorityPercent(n: number) {
  const y = Math.floor(n);
  return y < 2
    ? 0
    : y <= 20
      ? y
      : y >= 35
        ? 35
        : Math.min(32, 2 * Math.floor(y / 2));
}
export function annualTax(gross: number, months: number, young: boolean) {
  const exempt = young ? Math.min(limit, gross) : 0;
  const base = Math.max(
    0,
    Math.round(gross - exempt - months * STANDARD_TAX_COST),
  );
  const excess = Math.max(0, base - threshold);
  const pit = Math.max(
    0,
    Math.round(
      Math.min(base, threshold) * PIT_RATE_LOW +
        excess * PIT_RATE_HIGH -
        12 * TAX_FREE_MONTHLY_CREDIT,
    ),
  );
  return { gross, base, excess, pit, exempt, young };
}
type Kind = 'fixed' | 'benefit' | 'free' | 'annual' | 'annualFree';
export type Item = {
  id: string;
  name: string;
  kind: Kind;
  auto: number;
  on: boolean;
  amount: number;
  hint: string;
  blocked: boolean;
};
export function calculate(form: SalaryFormState, key: Force) {
  const sg = key === 'sg',
    f = form[key],
    b = form.benefits?.[key] ?? {};
  const base = positive(form.baseAmount),
    years = b.years ?? form.yearsOfService,
    young = b.young ?? form.under26;
  const months = Math.min(12, Math.max(1, Math.floor(b.months ?? 12)));
  const permanent = sg ? form.sg.category === 'stala' : !!b.permanent;
  const group =
    SG_GROUP_OPTIONS.find((g) => g.id === f.groupId) ?? SG_GROUP_OPTIONS[0];
  const cols = policeGroups[f.groupId] ?? policeGroups['1'];
  const column = cols[b.column ?? 3]
    ? (b.column ?? 3)
    : cols.findIndex((x) => x > 0);
  const ranks = sg ? SG_RANK_OPTIONS : POLICJA_RANK_OPTIONS;
  const rank = Math.max(
    0,
    ranks.findIndex((r) => r.id === f.rankId),
  );
  const items: Item[] = [];
  function add(
    id: string,
    name: string,
    kind: Kind,
    value: number,
    on = false,
    hint = '',
    blocked = false,
  ) {
    const auto = money(positive(value)),
      active = !blocked && (b.enabled?.[id] ?? on);
    const amount = active ? money(positive(b.overrides?.[id] ?? auto)) : 0;
    items.push({ id, name, kind, auto, on: active, amount, hint, blocked });
    return amount;
  }
  const baseSalary = add(
    'base',
    'Uposażenie zasadnicze',
    'fixed',
    roundTo10Pln(
      base *
        (sg ? (permanent ? group.permanent : group.multiplier) : cols[column]),
    ),
    true,
  );
  const seniorityPercent = getSeniorityPercent(years);
  const seniority = add(
    'years',
    'Wysługa lat · ' + seniorityPercent + '%',
    'fixed',
    roundUpTo10Groszy((baseSalary * seniorityPercent) / 100),
    true,
  );
  add(
    'rank',
    'Stopień',
    'fixed',
    roundUpTo10Groszy(base * ranks[rank].multiplier),
    true,
  );
  add(
    'service',
    'Służbowy lub funkcyjny',
    'fixed',
    f.serviceAllowance,
    true,
    'Kwota przykładowa lub zapisana. Wpisz kwotę z decyzji.',
  );
  const code = housingCounty(b.county, form.housingAllowance || undefined);
  const county = counties.find((c) => c[0] === code);
  const housingAllowance = add(
    'home',
    'Świadczenie mieszkaniowe',
    'free',
    county?.[2] ?? form.housingAllowance,
    !!county || form.housingAllowance > 0,
    'Po wymaganym szkoleniu i złożeniu wniosku. W SG także po bezpośrednio następującej szkole podoficerskiej. Wyłącz przy braku prawa.',
    !!b.quarters,
  );
  const capital = sg ? 0 : form.pol.capitalAllowance;
  add(
    'capital',
    'Stołeczny',
    'fixed',
    capital || roundUpTo10Groszy(base * 0.315),
    capital > 0,
    '31,5% kwoty bazowej. Tylko uprawnione stanowiska i jednostki.',
  );
  if (sg) {
    add(
      'border',
      'Graniczny',
      'fixed',
      form.sg.borderAllowance || 584,
      form.sg.borderAllowance > 0,
      'Uprawnione stanowiska zgodnie z § 10, m.in. kontrola ruchu granicznego.',
    );
    add(
      'counter',
      'Kontrterrorystyczny',
      'fixed',
      649,
      false,
      'Stanowiska określone w § 9 rozporządzenia SG.',
    );
    add(
      'sea',
      'Morski',
      'fixed',
      0,
      false,
      'Według decyzji, do ' + formatPln(roundUpTo10Groszy(0.3 * base)),
    );
  } else {
    add(
      'opp',
      'Oddział prewencji · OPP / SPPP',
      'fixed',
      500,
      false,
      'Stanowisko etatowe, poza służbą kandydacką.',
    );
    add(
      'dog',
      'Pies służbowy',
      'fixed',
      roundUpTo10Groszy(base * 0.1 * (b.dogs ?? 1)),
      false,
      'Stała opieka lub indywidualne szkolenie.',
    );
    add(
      'horse',
      'Koń służbowy',
      'fixed',
      roundUpTo10Groszy(base * 0.15 * (b.horses ?? 1)),
      false,
      'Przy współopiece wpisz połowę stawki.',
    );
    add(
      'counter',
      'Kontrterrorystyczny',
      'fixed',
      500,
      false,
      'BOA lub SPKP. Przy podwyższeniu wpisz kwotę z decyzji.',
    );
    add(
      'field',
      'Terenowy',
      'annual',
      roundUpTo10Groszy(base * 0.06) * (b.fieldDays ?? 0),
      false,
      '6% za rozpoczęty dzień uprawnionej akcji lub szkolenia poza właściwym obszarem.',
    );
    for (const [id, title] of [
      ['control', 'Kontrolerski'],
      ['trainer', 'Instruktorski'],
      ['special', 'Specjalny'],
    ])
      add(
        id,
        title,
        'fixed',
        id === 'trainer'
          ? roundUpTo10Groszy((base * (b.trainerRate ?? 0)) / 100)
          : 0,
        false,
        id === 'trainer' || id === 'special'
          ? 'Przy zbiegu dodatku specjalnego i instruktorskiego wliczamy tylko wyższy.'
          : 'Wpisz przyznaną stałą kwotę miesięczną.',
      );
  }
  add(
    'air',
    'Lotniczy',
    'fixed',
    roundUpTo10Groszy((base * (b.airRate ?? 0)) / 100),
    false,
    sg
      ? 'Podane stawki są maksymalne. Skoryguj do kwoty z decyzji.'
      : 'Wybierz stawkę według nalotu ogółem i jako dowódca w Lotnictwie Policji.',
  );
  add(
    'other',
    'Pozostałe stałe dodatki',
    'fixed',
    f.otherAllowance,
    f.otherAllowance > 0,
    'Nie powtarzaj kwot z innych pozycji.',
  );
  const sum = (kind: Kind) =>
    money(items.reduce((s, i) => s + (i.kind === kind ? i.amount : 0), 0));
  const trainer = items.find((i) => i.id === 'trainer');
  const special = items.find((i) => i.id === 'special');
  const skipped =
    trainer?.amount && special?.amount
      ? trainer.amount > special.amount
        ? special
        : trainer
      : undefined;
  const fixed = money(sum('fixed') - (skipped?.amount ?? 0));
  const field = items.find((i) => i.id === 'field')?.amount ?? 0;
  add(
    'long',
    'Długoletnia służba · 15+',
    'benefit',
    ((baseSalary + seniority) *
      (years >= 15 ? Math.min(15, Math.floor(years) - 10) : 0)) /
      100,
    years >= 15,
    '5–15% zasadniczego z wysługą. Sprawdź zaliczony staż.',
  );
  add(
    'mot',
    'Motywacyjne · 25+',
    'benefit',
    years >= 28.5 ? 2500 : years >= 25 ? 1500 : 0,
    false,
    'Po przyznaniu, od 25 lat lub od 28 lat i 6 miesięcy.',
  );
  const thirteenth = add(
    '13',
    'Trzynastka',
    'annual',
    sg || months >= 6 ? (fixed * months + field) / 12 : 0,
    true,
    '1/12 otrzymanego uposażenia. Policja zwykle od 6 miesięcy. Przy wyjątkach lub zmianie płacy skoryguj kwotę.',
  );
  const norm = b.uniform ?? (years < 1 ? 'first' : 'regular');
  const corps = rank >= 15 ? 3 : rank >= 9 ? 2 : rank >= 5 ? 1 : 0;
  const policeUniform =
    [
      [2197.4, 2199.4, 2204, 3240.9],
      [2395.9, 2397.9, 2402.5, 3240.9],
      [1883.5, 1885.5, 1890.1, 3240.9],
    ][norm === 'traffic' ? 1 : norm === 'crime' ? 2 : 0][corps] +
    (b.female ? 26 : 0);
  const contract = form.sg.category === 'kontraktowa';
  const uniform = sg
    ? norm === 'first'
      ? contract
        ? 537
        : 565
      : contract
        ? 1307
        : rank >= 22
          ? 4222
          : norm === 'command'
            ? 2453
            : 2140
    : permanent
      ? policeUniform
      : 1638.9;
  add(
    'uniform',
    'Mundurówka',
    'annualFree',
    uniform,
    false,
    'Pełna norma. Uwzględnij wydanie w naturze, okres zaopatrzeniowy i ewentualne potrącenia.',
  );
  add(
    'holiday',
    'Dopłata do wypoczynku',
    'annual',
    (sg ? money(base * 0.3341) : Math.ceil(base * 0.2635)) * (b.people ?? 1),
    false,
    'Po nabyciu prawa do urlopu i spełnieniu warunków wypoczynku. Wlicz siebie.',
  );
  add(
    'hours',
    'Nadgodziny',
    'annual',
    (fixed * Math.ceil(b.hours ?? 0)) / 172,
    false,
    'Tylko godziny do wypłaty, bez odebranych jako czas wolny.',
  );
  const jubilee: Record<number, number> = {
    20: 0.75,
    25: 1,
    30: 1.5,
    35: 2,
    40: 3,
  };
  add(
    'jubilee',
    'Nagroda jubileuszowa',
    'annual',
    fixed * (jubilee[Math.floor(years)] ?? 0),
    false,
    'W roku osiągnięcia 20, 25, 30, 35 lub 40 lat zaliczonego stażu.',
  );
  add(
    'start',
    'Zasiłek na zagospodarowanie',
    'annual',
    fixed,
    false,
    'Jednorazowo przy mianowaniu na stałe, jeśli wcześniej nie pobrano.',
    !permanent,
  );
  add(
    'reward',
    'Nagrody uznaniowe i zadania zlecone',
    'annual',
    0,
    false,
    'Wpisz sumę za rok.',
  );
  add(
    'travel',
    'Przejazdy i zwroty kosztów',
    'annualFree',
    0,
    false,
    'Wpisz kwotę po potrąceniach.',
  );
  const extras = Array.isArray(b.extras) ? b.extras : [];
  return {
    years,
    permanent,
    column,
    norm,
    housingAllowance,
    ...settlePay({
      items,
      skipped,
      extras,
      months,
      young,
      fixed,
      field,
      baseSalary,
      thirteenth,
    }),
  };
}

export function settlePay({
  items,
  skipped,
  extras = [],
  months,
  young,
  fixed,
  field = 0,
  baseSalary,
  thirteenth,
}: {
  items: Item[];
  skipped?: Item;
  extras?: Extra[];
  months: number;
  young: boolean;
  fixed: number;
  field?: number;
  baseSalary: number;
  thirteenth: number;
}) {
  const sum = (kind: Kind) =>
    money(items.reduce((s, i) => s + (i.kind === kind ? i.amount : 0), 0));
  const custom = (monthly: boolean, net: boolean) =>
    extras.reduce(
      (s, x) =>
        s + (x.monthly === monthly && x.net === net ? positive(x.amount) : 0),
      0,
    );
  const grossMonthly = money(fixed + sum('benefit') + custom(true, false));
  const free = money(sum('free') + custom(true, true));
  const annualGross = money(sum('annual') + custom(false, false)),
    annualFree = money(sum('annualFree') + custom(false, true));
  // Compare annualized ordinary pay to the same period with irregular payments.
  function net(gross: number, extra = 0, healthBase = fixed, daily = 0) {
    const tax = annualTax(money(gross * months + extra), months, young);
    const health = money(
      money(healthBase * HEALTH_INSURANCE_RATE) * months +
        money(daily * HEALTH_INSURANCE_RATE),
    );
    return { tax, health, total: money(tax.gross - health - tax.pit) };
  }
  const ordinary = net(grossMonthly),
    year = net(grossMonthly, annualGross, fixed, field),
    basic = net(baseSalary, 0, baseSalary);
  const netMonthly = money(ordinary.total / months),
    totalMonthlyTakeHome = money(netMonthly + free);
  const annual = money(year.total + free * months + annualFree);
  return {
    items,
    skipped,
    extras,
    months,
    young,
    baseSalary,
    grossMonthly,
    netMonthly,
    totalMonthlyTakeHome,
    pitTax: money(ordinary.tax.pit / months),
    healthInsurance: money(ordinary.health / months),
    annualNetWith13th: net(grossMonthly, thirteenth).total,
    annual,
    average: money(annual / 12),
    monthlyBonus: money(totalMonthlyTakeHome - basic.total / months),
    annualBonus: money(annual - basic.total),
    tax: year.tax,
    health: year.health,
    annualFree,
    free,
    annualGross,
  };
}
export type SalaryBreakdown = ReturnType<typeof calculate>;
export const calculatePoliceSalary = (f: SalaryFormState) =>
  calculate(f, 'pol');
export const calculateSgSalary = (f: SalaryFormState) => calculate(f, 'sg');
export function formatPln(n: number) {
  return (
    n.toLocaleString('pl-PL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' zł'
  );
}
