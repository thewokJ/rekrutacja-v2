import {
  PIT_THRESHOLD_ANNUAL,
  UNDER26_EXEMPT_ANNUAL_LIMIT,
} from '../data/salaryTables';
export const names = { lomza: 'Łomża', warszawa: 'Warszawa', rybnik: 'Rybnik' };
export type City = keyof typeof names;
export const cities = Object.keys(names) as City[];
export const info =
  'https://www.strazmiejska.waw.pl/images/artykuly/Praca/Informator_Aplikant_2026.pdf';
export const offer =
  'https://strazmiejska.bip.warszawa.pl/web/strazmiejska.bip.warszawa.pl/-/979-aplikant-k/m-w-charakterze-straznika-miejskiego-';
export const sources = {
  warszawa: 'https://strazmiejska.bip.warszawa.pl/oferty-pracy',
  lomza: 'https://www.lomza.pl/index.php?wiad=108',
  rybnik: 'https://bip.um.rybnik.eu/Default.aspx?Page=117&Id=1112437',
};
export const law = (id: string) => 'https://eli.gov.pl/eli/DU/' + id + '/ogl';
export const jobs = [
  'Aplikant',
  'Młodszy strażnik',
  'Strażnik',
  'Starszy strażnik',
  'Młodszy specjalista',
  'Specjalista',
  'Starszy specjalista',
  'Młodszy inspektor',
  'Inspektor',
  'Starszy inspektor',
  'Zastępca kierownika',
  'Kierownik',
  'Zastępca naczelnika',
  'Naczelnik',
  'Zastępca komendanta',
  'Komendant',
];
// Tabela II, załącznik 3. Dwa ostatnie stanowiska zależą od progu 100 tys. mieszkańców.
export function floorFor(city: City, job: number) {
  return [
    4940,
    4970,
    5000,
    5030,
    5030,
    5060,
    5090,
    5090,
    5090,
    5200,
    5200,
    5310,
    5200,
    5310,
    city === 'lomza' ? 5310 : 5410,
    city === 'lomza' ? 5410 : 5630,
  ][job];
}
export function payDefaults(city: City) {
  return {
    job: 0,
    base: city === 'warszawa' ? 7200 : 0,
    years: 0,
    months: 12,
    functional: 0,
    special: 0,
    bonus: 0,
    night: 0,
    hours: 168,
    ot: 0,
    holiday: 0,
    social: 0,
    other: 0,
    award: 0,
    ppk: 0,
    young: false,
    thirteen: true,
    manual13: false,
    annual: 0,
    jubilee: false,
    jubileeBase: 0,
  };
}
export type Pay = ReturnType<typeof payDefaults>;
const round = (n: number) => Math.round(n * 100 + 1e-8) / 100;
const contribution = (n: number) =>
  round(round(n * 0.0976) + round(n * 0.015) + round(n * 0.0245));
export function pay(p: Pay) {
  const months = Math.max(1, Math.min(12, Math.floor(p.months))),
    years = Math.floor(p.years);
  const seniority = years < 5 ? 0 : Math.min(years, 20);
  const night = round(((4950 * 0.2) / Math.max(1, p.hours)) * p.night);
  const reg = round(
    p.base * (1 + seniority / 100) + p.special + p.functional + p.bonus,
  );
  const gross = round(reg + night + p.ot + p.holiday + p.other);
  const thirteenth = p.thirteen
    ? p.manual13
      ? p.annual
      : months >= 6
        ? round(gross * months * 0.085)
        : 0
    : 0;
  const rate =
    (
      { 20: 0.75, 25: 1, 30: 1.5, 35: 2, 40: 3, 45: 4 } as Record<
        number,
        number
      >
    )[years] ?? 0;
  const jubilee = p.jubilee ? round((p.jubileeBase || reg) * rate) : 0;
  function result(extra: number, reward: number) {
    const zus = round(contribution(gross) * months + contribution(extra));
    const health = round(
      round((gross - contribution(gross)) * 0.09) * months +
        round((extra - contribution(extra)) * 0.09),
    );
    const ppk = round(
      round((gross * p.ppk) / 100) * months + round((extra * p.ppk) / 100),
    );
    const employer = p.ppk
      ? round(round(gross * 0.015) * months + round(extra * 0.015))
      : 0;
    const total = round(gross * months + extra + reward);
    const taxable = total + employer;
    const exempt = p.young ? Math.min(taxable, UNDER26_EXEMPT_ANNUAL_LIMIT) : 0;
    const base = Math.max(
      0,
      Math.round(
        taxable -
          exempt -
          zus * (1 - exempt / Math.max(taxable, 1)) -
          months * 250,
      ),
    );
    const excess = Math.max(0, base - PIT_THRESHOLD_ANNUAL);
    const pit = Math.max(
      0,
      Math.round((base - excess) * 0.12 + excess * 0.32 - 3600),
    );
    return {
      zus,
      health,
      ppk,
      base,
      excess,
      pit,
      exempt,
      total,
      net: round(total - zus - health - ppk - pit),
    };
  }
  const regular = result(0, 0),
    year = result(thirteenth + p.award, jubilee);
  return {
    ...year,
    seniority,
    night,
    gross,
    thirteenth,
    jubilee,
    monthly: round(regular.net / months),
    annual: round(year.net + p.social),
    average: round((year.net + p.social) / 12),
  };
}
export type Question = {
  id: string;
  topic: string;
  prompt: string;
  correct: string;
  wrong: string[];
  why: string;
  source: string;
};
export type Attempt = { day: string; score: number; count: number };
export type Workout = {
  day: string;
  values: number[];
  front: boolean;
  back: boolean;
};
export function evaluate(w: Workout) {
  return [18, 18, 22, 34]
    .map((n, i) =>
      i === 3 ? w.values[i] > 0 && w.values[i] <= n : w.values[i] >= n,
    )
    .concat(w.front, w.back);
}
export function profile(city: City) {
  return {
    salary: payDefaults(city),
    goal: 10,
    done: [] as string[],
    docs: [] as string[],
    mistakes: [] as string[],
    custom: [] as Question[],
    attempts: [] as Attempt[],
    logs: [] as Workout[],
  };
}
export type Profile = ReturnType<typeof profile>;
export type Profiles = Record<City, Profile>;
export type Props = {
  city: City;
  data: Profile;
  patch: (p: Partial<Profile>) => void;
};
export function today() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export const storageKey = 'rekrutacja_sm_1';
export function restore(raw: string) {
  const x = JSON.parse(raw);
  if (x.version !== 1 || !cities.includes(x.city)) throw Error();
  const valid = (n: unknown) =>
    typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1e7;
  const str = (s: unknown) => typeof s === 'string';
  const list = (a: unknown) => Array.isArray(a) && a.every(str);
  for (const c of cities) {
    const p: Profile = x.profiles[c];
    if (
      ![5, 10, 20, 30, 50].includes(p.goal) ||
      ![p.docs, p.done, p.mistakes].every(list) ||
      !Array.isArray(p.custom) ||
      !p.custom.every(
        (q) =>
          [q.id, q.topic, q.prompt, q.correct, q.why, q.source].every(str) &&
          list(q.wrong) &&
          q.wrong.length > 0 &&
          q.wrong.every((v) => v.trim() && v !== q.correct) &&
          q.correct.trim() &&
          /^https?:\/\//.test(q.source),
      ) ||
      !Array.isArray(p.logs) ||
      !p.logs.every(
        (w) =>
          str(w.day) &&
          Array.isArray(w.values) &&
          w.values.length === 4 &&
          w.values.every(valid) &&
          typeof w.front === 'boolean' &&
          typeof w.back === 'boolean',
      ) ||
      !Array.isArray(p.attempts) ||
      !p.attempts.every(
        (a) =>
          str(a.day) &&
          valid(a.score) &&
          valid(a.count) &&
          a.count > 0 &&
          a.score <= a.count,
      )
    )
      throw Error();
    for (const [k, v] of Object.entries(payDefaults(c))) {
      const n = p.salary[k as keyof Pay];
      if (typeof n !== typeof v || (typeof v === 'number' && !valid(n)))
        throw Error();
    }
    if (
      !jobs[p.salary.job] ||
      p.salary.months < 1 ||
      p.salary.months > 12 ||
      ![0, 2, 3, 4].includes(p.salary.ppk)
    )
      throw Error();
  }
  return x as { city: City; version: number; profiles: Profiles };
}
export function load() {
  try {
    return restore(localStorage.getItem(storageKey) ?? '');
  } catch {
    return {
      city: 'lomza' as City,
      version: 1,
      profiles: {
        lomza: profile('lomza'),
        warszawa: profile('warszawa'),
        rybnik: profile('rybnik'),
      },
    };
  }
}
