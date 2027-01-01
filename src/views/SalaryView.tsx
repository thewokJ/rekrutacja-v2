import { CareerView } from './CareerView';
import {
  comparisonSettings,
  comparisonForm,
  type Comparison,
} from '../lib/salaryComparison';
import {
  sopProfile,
  sopPresets,
  type SopPreset,
  schedules,
  type Agency,
  type AgencyProfile,
} from '../data/agencyPay';
import { calculateAgency } from '../lib/agencyCalculator';
import { StudyPresets } from '../components/StudyPresets';
import { serviceStudyPreset } from '../lib/studyPresets';
import { useState } from 'react';
import { RotateCcw, Wallet, ChevronDown } from 'lucide-react';
import { counties, housingCounty, WARSAW } from '../data/housing';
import {
  DEFAULT_SALARY_FORM as defaults,
  POLICJA_GROUP_OPTIONS,
  POLICJA_RANK_OPTIONS,
  SG_GROUP_OPTIONS,
  SG_RANK_OPTIONS,
  policeGroups,
  laws,
  PIT_THRESHOLD_ANNUAL as threshold,
  UNDER26_EXEMPT_ANNUAL_LIMIT as limit,
  type Force,
  type SalaryFormState,
  type Benefits,
  type Extra,
} from '../data/salaryTables';
import {
  calculate,
  formatPln as pln,
  type settlePay,
} from '../lib/salaryCalculator';
import './salary.css';

function Field({
  label,
  value,
  change,
  max = 10000000,
  min = 0,
  step = 0.01,
}: {
  label: string;
  value: number;
  change: (n: number) => void;
  max?: number;
  min?: number;
  step?: number;
}) {
  const [empty, setEmpty] = useState(false);
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={empty ? '' : value || ''}
        onBlur={() => setEmpty(false)}
        placeholder="0"
        onChange={(e) => {
          setEmpty(!e.target.value);
          change(
            Math.min(
              max,
              Math.max(
                min,
                step === 1 ? Math.floor(+e.target.value) : +e.target.value,
              ),
            ),
          );
        }}
      />
    </label>
  );
}
function Toggle({
  label,
  on,
  change,
}: {
  label: string;
  on: boolean;
  change: (v: boolean) => void;
}) {
  return (
    <label className="pay-check">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => change(e.target.checked)}
      />
      {label}
    </label>
  );
}
function Row({ title, value }: { title: string; value: number }) {
  return (
    <div className="pay-row">
      <span>{title}</span>
      <b>{pln(value)}</b>
    </div>
  );
}
function Summary({
  r,
  title,
}: {
  r: ReturnType<typeof settlePay>;
  title: string;
}) {
  const { tax } = r;
  return (
    <div className="space-y-3 min-w-0">
      <section className="pay-total">
        <p>{title} · na rękę / miesiąc służby</p>
        <strong>{pln(r.totalMonthlyTakeHome)}</strong>
        <div className="pay-grid">
          <div>
            Średnio / 12 mies.<b>{pln(r.average)}</b>
          </div>
          <div>
            Za rok · {r.months} mies. służby<b>{pln(r.annual)}</b>
          </div>
        </div>
        <Row title="Dodatki netto / mies." value={r.monthlyBonus} />
        <Row title="Dodatki netto / rok" value={r.annualBonus} />
      </section>
      <section className="card p-4 space-y-2" aria-label="Próg podatkowy">
        <h3>Próg podatkowy</h3>
        <div
          role="status"
          className={tax.excess ? 'pay-warning' : 'pay-status'}
        >
          {tax.excess
            ? 'Przekroczony próg PIT · 32%'
            : tax.base === threshold
              ? 'Osiągnięty próg PIT'
              : 'Poniżej progu 32%'}
        </div>
        <Row title="Roczna podstawa PIT" value={tax.base} />
        <progress
          aria-label="Wykorzystanie progu PIT"
          max={threshold}
          value={Math.min(threshold, tax.base)}
        />
        <small>
          Stawka 32% obejmuje tylko nadwyżkę ponad 120 000 zł. Szacunek dla tej
          służby obejmuje trzynastkę za wskazany okres, jeśli jest włączona.
        </small>
        {tax.excess ? (
          <>
            <Row title="Nadwyżka w stawce 32%" value={tax.excess} />
            <Row title="Podatek od nadwyżki" value={tax.excess * 0.32} />
          </>
        ) : (
          <Row title="Do progu 32%" value={threshold - tax.base} />
        )}
        {tax.young && (
          <>
            <Row title="Ulga dla młodych · wykorzystano" value={tax.exempt} />
            <progress
              aria-label="Wykorzystanie ulgi dla młodych"
              max={limit}
              value={tax.exempt}
            />
            <small>
              {tax.gross > limit
                ? 'Przekroczono limit ulgi o ' + pln(tax.gross - limit)
                : 'Pozostało ' + pln(limit - tax.exempt)}{' '}
              z limitu 85 528 zł przychodu. To osobny limit.
            </small>
          </>
        )}
        <Row title="Szacowany PIT za rok" value={tax.pit} />
      </section>
      <details className="card p-4">
        <summary>Rozliczenie brutto i netto</summary>
        {r.items
          .filter((i) => i.amount > 0 && i !== r.skipped)
          .map((i) => (
            <Row
              key={i.id}
              title={
                i.name + (i.kind.startsWith('annual') ? ' / rok' : ' / mies.')
              }
              value={i.amount}
            />
          ))}
        <hr />
        {r.extras.map((x, i) => (
          <Row
            key={i}
            title={
              (x.name || 'Własna pozycja') +
              (x.net ? ' netto' : ' brutto') +
              (x.monthly ? ' / mies.' : ' / rok')
            }
            value={x.amount}
          />
        ))}
        <Row title="Brutto / mies." value={r.grossMonthly} />
        <Row title="Zdrowotna / mies." value={-r.healthInsurance} />
        <Row title="Średni PIT bez nagród / mies." value={-r.pitTax} />
        <Row title="Netto / mies." value={r.netMonthly} />
        <Row title="Świadczenia netto / mies." value={r.free} />
        <hr />
        <Row title="Nieregularne brutto / rok" value={r.annualGross} />
        <Row title="Nieregularne netto¹ / rok" value={r.annualFree} />
        <Row title="Zdrowotna / rok" value={-r.health} />
        <Row title="PIT / rok" value={-tax.pit} />
        <Row title="Razem netto / rok" value={r.annual} />
        <small>
          ¹ Kwoty podane jako netto lub zwolnione. Sumy obejmują też własne
          pozycje. Dodatki netto to różnica względem samej pensji zasadniczej.
        </small>
      </details>
    </div>
  );
}

function BoundedAmount({
  label,
  value,
  min,
  max,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  change: (n: number) => void;
}) {
  const [draft, setDraft] = useState<string>();
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="0.01"
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          change(Math.min(max, Math.max(min, +e.target.value)));
        }}
        onBlur={() => setDraft(undefined)}
      />
    </label>
  );
}

function CountyOptions() {
  return (
    <>
      {counties.map(([id, name, amount]) => (
        <option key={id} value={id}>
          {name} · {amount} zł
        </option>
      ))}
      <option value="">Własna kwota / brak</option>
    </>
  );
}

function HousingFields({
  service,
  form,
  onChange,
  comparing = false,
}: ProfileProps & { comparing?: boolean }) {
  const view = comparing ? comparisonForm(form) : form;
  const sop = service === 'sop';
  const p = view.agencies?.sop ?? {};
  const b: Benefits = sop ? {} : (view.benefits?.[service] ?? {});
  const county = sop
    ? housingCounty(p.county, p.home)
    : housingCounty(b.county, form.housingAllowance || undefined);
  const custom = sop ? p.home : b.overrides?.home;
  const rate =
    counties.find((c) => c[0] === county)?.[2] ??
    (sop ? 0 : form.housingAllowance);
  const enabled = sop
    ? (p.homeEnabled ?? (!!county || !!p.home))
    : (b.enabled?.home ?? (!!county || rate > 0));
  function save(
    code: string | undefined,
    home: number | undefined,
    on: boolean,
    quarters = b.quarters,
  ) {
    if (comparing) {
      const comparison = comparisonSettings(form);
      const amounts = { ...comparison.amounts };
      if (home !== custom) {
        if (home === undefined) amounts[service] = rate;
        else amounts[service] = home;
      }
      const next = { ...form, comparison: { ...comparison, amounts } };
      if (service === 'sop')
        onChange({
          ...next,
          agencies: { sop: { ...form.agencies?.sop, homeEnabled: on } },
        });
      else
        onChange({
          ...next,
          benefits: {
            ...form.benefits,
            [service]: {
              ...form.benefits?.[service],
              quarters,
              enabled: { ...b.enabled, home: on },
            },
          },
        });
      return;
    }
    if (service === 'sop') {
      onChange({
        ...form,
        agencies: {
          ...form.agencies,
          sop: { ...p, county: code, home, homeEnabled: on },
        },
      });
      return;
    }
    const overrides = { ...b.overrides };
    if (home === undefined) delete overrides.home;
    else overrides.home = home;
    onChange({
      ...form,
      benefits: {
        ...form.benefits,
        [service]: {
          ...b,
          county: code,
          quarters,
          overrides,
          enabled: { ...b.enabled, home: on },
        },
      },
    });
  }
  return (
    <>
      {!comparing && (
        <label>
          Miasto lub powiat
          <select
            value={county ?? ''}
            onChange={(e) => save(e.target.value, undefined, !!e.target.value)}
          >
            <CountyOptions />
          </select>
        </label>
      )}
      {!sop && (
        <Toggle
          label="Szkolenie, kwatera lub brak prawa"
          on={!!b.quarters}
          change={(v) => save(county, custom, enabled, v)}
        />
      )}
      {b.quarters ? (
        <small>Mieszkaniowe wyłączone do czasu uzyskania prawa.</small>
      ) : (
        <>
          <Toggle
            label="Świadczenie mieszkaniowe"
            on={enabled}
            change={(on) => save(county, custom, on)}
          />
          {enabled && (
            <>
              <Field
                label="Mieszkaniowe netto (zł / mies.)"
                value={custom ?? rate}
                change={(amount) => save(county, amount, true)}
              />
              {custom !== undefined && custom !== rate && county && (
                <button
                  className="pay-btn"
                  onClick={() => save(county, undefined, true)}
                >
                  Przywróć {pln(rate)}
                </button>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

type ProfileProps = {
  service: Force | Agency;
  form: SalaryFormState;
  onChange: (f: SalaryFormState) => void;
};
function ComparisonSettings({
  service,
  form,
  onChange,
  result,
}: ProfileProps & {
  result: ReturnType<typeof calculate> | ReturnType<typeof calculateAgency>;
}) {
  const p = form.agencies?.sop ?? {};
  const b: Benefits = service === 'sop' ? {} : (form.benefits?.[service] ?? {});
  function patch(data: Pick<Benefits, 'enabled' | 'months'>) {
    if (service !== 'sop')
      onChange({
        ...form,
        benefits: { ...form.benefits, [service]: { ...b, ...data } },
      });
  }
  return (
    <>
      {service === 'sop' && (
        <label>
          Preset SOP
          <select
            value={
              Object.entries(sopPresets).find(
                ([, v]) =>
                  v.group === (p.group ?? '15') &&
                  v.rank === (p.rank ?? 'szeregowy') &&
                  v.years === (p.years ?? form.yearsOfService) &&
                  (p.specialPercent ?? 1) === 1,
              )?.[0] ?? ''
            }
            onChange={(e) =>
              onChange({
                ...form,
                agencies: {
                  ...form.agencies,
                  sop: { ...p, ...sopProfile(e.target.value as SopPreset) },
                },
              })
            }
          >
            <option value="" disabled>
              Własne ustawienia
            </option>
            {Object.entries(sopPresets).map(([id, v]) => (
              <option key={id} value={id}>
                {v.label}
              </option>
            ))}
          </select>
          <small>
            Ustawia stanowisko, stopień i dodatek specjalny (1%). W porównaniu
            obowiązuje wspólny staż.
          </small>
        </label>
      )}
      {service === 'sop' ? (
        <small>Symulacja SOP obejmuje 12 miesięcy służby.</small>
      ) : (
        <Field
          label="Miesiące służby w roku"
          value={result.months}
          min={1}
          max={12}
          step={1}
          change={(months) => patch({ months })}
        />
      )}
      <HousingFields
        comparing
        service={service}
        form={form}
        onChange={onChange}
      />
      <Toggle
        label="Trzynastka"
        on={
          service === 'sop'
            ? (p.thirteenth ?? true)
            : (b.enabled?.['13'] ?? true)
        }
        change={(on) =>
          service === 'sop'
            ? onChange({
                ...form,
                agencies: { ...form.agencies, sop: { ...p, thirteenth: on } },
              })
            : patch({ enabled: { ...b.enabled, '13': on } })
        }
      />
      {service !== 'sop' && (
        <Toggle
          label="Dodatek stołeczny"
          on={!!result.items.find((i) => i.id === 'capital')?.on}
          change={(on) => patch({ enabled: { ...b.enabled, capital: on } })}
        />
      )}
      <Row title="Netto / mies." value={result.totalMonthlyTakeHome} />
      <Row
        title={'Netto / rok · ' + result.months + ' mies.'}
        value={result.annual}
      />
    </>
  );
}

function AgencyPanel({
  agency,
  form,
  onChange,
  r,
}: {
  agency: Agency;
  form: SalaryFormState;
  onChange: (f: SalaryFormState) => void;
  r: ReturnType<typeof calculateAgency>;
}) {
  const p = form.agencies?.[agency] ?? {};
  const patch = (data: Partial<AgencyProfile>) =>
    onChange({
      ...form,
      agencies: { ...form.agencies, [agency]: { ...p, ...data } },
    });
  const example = (id: SopPreset) => ({
    ...form,
    agencies: {
      ...form.agencies,
      sop: {
        ...sopProfile(id),
        young: r.young,
        county: p.county,
        home: p.home,
        homeEnabled: p.homeEnabled,
      },
    },
  });
  const { groups, ranks, name, sources } = schedules[agency];
  return (
    <div className="pay-layout">
      <Summary r={r} title={name} />
      <div className="space-y-3 min-w-0">
        <section className="card p-4 space-y-3">
          <h3>{name}</h3>
          <div className="flex flex-wrap gap-2">
            {(['course', 'after', 'senior'] as const).map((id) => (
              <button
                key={id}
                className="pay-btn"
                onClick={() => onChange(example(id))}
              >
                {sopPresets[id].label}
              </button>
            ))}
          </div>
          <small>
            Przykładowe stanowiska i stopnie. Presety zachowują ulgę podatkową i
            ustawienia mieszkaniowe, ustawiają dodatek specjalny na 1% i
            resetują pozostałe dodatki.
          </small>
          <StudyPresets
            student={{
              amount: calculateAgency(example('student'), 'sop')
                .totalMonthlyTakeHome,
              description: 'Funkcjonariusz · szeregowy, gr. 14, bez wysługi',
            }}
            graduate={{
              amount: calculateAgency(example('graduate'), 'sop')
                .totalMonthlyTakeHome,
              description: 'To samo stanowisko · 3 lata wysługi za licencjat',
            }}
            note="Zakładamy ukończone trzyletnie studia przed służbą i zaliczenie ich do wysługi zgodnie z art. 165 ust. 3 ustawy o SOP."
            apply={(id) => onChange(example(id))}
          />
          <small>
            Symulacja za pełny rok. Początkowo pokazujemy najniższe stawki
            tabeli i minimalny dodatek. Faktyczna oferta zależy od przydziału.
          </small>
          <label>
            Grupa i stanowisko
            <select
              value={r.group.id}
              onChange={(e) => patch({ group: e.target.value })}
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.id} · {g.name} · {pln(g.salary)}
                </option>
              ))}
            </select>
          </label>
          <Row title={r.group.name} value={r.baseSalary} />
          <label>
            Stopień służbowy
            <select
              value={r.rank}
              onChange={(e) => patch({ rank: e.target.value })}
            >
              {Object.entries(ranks).map(([rank, v]) => (
                <option key={rank} value={rank}>
                  {rank} · {pln(v)}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="Pełne lata wysługi"
            value={r.years}
            max={60}
            step={1}
            change={(years) => patch({ years })}
          />
          <Row title={'Wysługa · ' + r.percent + '%'} value={r.seniority} />
          <Toggle
            label="Ulga dla młodych (poniżej 26 lat)"
            on={r.young}
            change={(young) => patch({ young })}
          />
        </section>
        <section className="card p-4 space-y-3">
          <h3>Dodatki miesięczne</h3>
          <BoundedAmount
            label="Dodatek specjalny (1–50%)"
            min={1}
            max={50}
            value={p.specialPercent ?? 1}
            change={(specialPercent) => patch({ specialPercent })}
          />
          <Row
            title="Dodatek specjalny"
            value={r.items.find((i) => i.id === 'special')!.amount}
          />
          <small>
            Przy opinii bardzo dobrej lub wzorowej ustaw co najmniej 5%.
          </small>
          {r.longService > 0 && (
            <Toggle
              label={
                'Świadczenie za długoletnią służbę · ' + pln(r.longService)
              }
              on={p.longService ?? true}
              change={(longService) => patch({ longService })}
            />
          )}
          <Field
            label="Inne stałe dodatki brutto (zł)"
            value={p.other ?? 0}
            change={(other) => patch({ other })}
          />
          <HousingFields service={agency} form={form} onChange={onChange} />
          <small>
            Wpisz kwoty zgodne z decyzją. Pozostaw zero, jeśli świadczenie nie
            przysługuje.
          </small>
        </section>
        <section className="card p-4 space-y-3">
          <h3>Wypłaty roczne</h3>
          <Toggle
            label="Trzynastka · 1/12 rocznego uposażenia"
            on={p.thirteenth ?? true}
            change={(thirteenth) => patch({ thirteenth })}
          />
          <Field
            label="Mundurówka netto (zł)"
            value={p.uniform ?? 0}
            change={(uniform) => patch({ uniform })}
          />
          <Field
            label="Inne nagrody brutto (zł)"
            value={p.reward ?? 0}
            change={(reward) => patch({ reward })}
          />
        </section>
        <details className="card p-4 space-y-3">
          <summary>Założenia i źródła stawek</summary>
          <p>
            Szacunek obejmuje 12 miesięcy służby i nagrodę za ten okres. PIT
            liczymy bez innych dochodów, a składkę zdrowotną 9% od stałego
            uposażenia. Podane kwoty netto doliczamy po potrąceniach.
          </p>
          <div className="flex flex-wrap gap-3">
            {sources.map((id) => (
              <a
                key={id}
                href={'https://eli.gov.pl/eli/DU/' + id + '/ogl'}
                target="_blank"
                rel="noreferrer"
              >
                Dz.U. {id}
              </a>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}

export function SalaryView({
  form,
  onChange,
}: {
  form: SalaryFormState;
  onChange: (f: SalaryFormState) => void;
}) {
  const [tab, setTab] = useState<Force | Agency | 'compare' | 'career'>('sg');
  const [left, setLeft] = useState<Force | Agency>('sg');
  const [right, setRight] = useState<Force | Agency>('pol');
  const agencies = ['sg', 'pol', 'sop'] as const;
  const key = tab === 'pol' ? 'pol' : 'sg',
    sg = key === 'sg',
    f = form[key],
    b = form.benefits?.[key] ?? {};
  const names = {
    sg: 'Straż Graniczna',
    pol: 'Policja',
    sop: 'SOP',
    compare: 'Porównanie',
    career: 'Kariera',
  };
  const shared = comparisonSettings(form);
  function updateShared(data: Partial<Comparison>) {
    onChange({ ...form, comparison: { ...shared, ...data } });
  }
  const view = tab === 'compare' ? comparisonForm(form) : form;
  const results = {
      sg: calculate(view, 'sg'),
      pol: calculate(view, 'pol'),
      sop: calculateAgency(view, 'sop'),
    },
    r = results[key];
  const patch = (
    data: Partial<Benefits>,
    fields: Partial<SalaryFormState['sg'] & SalaryFormState['pol']> = {},
  ) =>
    onChange({
      ...form,
      [key]: { ...f, ...fields },
      benefits: { ...form.benefits, [key]: { ...b, ...data } },
    });
  const reset = (id: string) => {
    const overrides = { ...b.overrides };
    delete overrides[id];
    return overrides;
  };
  const extras = Array.isArray(b.extras) ? b.extras : [];
  const update = (i: number, data: Partial<Extra>) =>
    patch({ extras: extras.map((x, j) => (i === j ? { ...x, ...data } : x)) });
  function preset(id: string) {
    const start = id === 'start',
      after = id === 'after',
      border = id === 'border',
      opp = id === 'opp';
    const fields = sg
      ? {
          ...defaults.sg,
          ...(after
            ? { groupId: '02', rankId: 'kapral', serviceAllowance: 650 }
            : {}),
        }
      : {
          ...defaults.pol,
          groupId: id === 'course' ? '1' : '2',
          serviceAllowance: opp ? 500 : 490,
        };
    const warsaw = !sg && id !== 'course';
    const settings: Benefits = {
      young: r.young,
      years: 0,
      quarters: start || id === 'course',
      county: WARSAW,
      enabled: {
        border,
        opp,
        capital: warsaw,
        home: !start && id !== 'course',
      },
    };
    onChange({
      ...form,
      [key]: fields,
      benefits: { ...form.benefits, [key]: settings },
    });
  }
  const student = serviceStudyPreset(form, key, 'student');
  const graduate = serviceStudyPreset(form, key, 'graduate');
  const groups = sg ? SG_GROUP_OPTIONS : POLICJA_GROUP_OPTIONS,
    ranks = sg ? SG_RANK_OPTIONS : POLICJA_RANK_OPTIONS;
  const sections: [string, string[]][] = [
    [
      'Mieszkanie i dodatki miesięczne',
      ['home', 'capital', 'border', 'opp', 'long', 'mot'],
    ],
    ['Trzynastka, mundurówka i wypoczynek', ['13', 'uniform', 'holiday']],
    [
      'Specjalizacje i inne dodatki',
      [
        'counter',
        'sea',
        'air',
        'dog',
        'horse',
        'field',
        'control',
        'trainer',
        'special',
        'other',
      ],
    ],
    [
      'Nadgodziny i wypłaty jednorazowe',
      ['hours', 'jubilee', 'start', 'reward', 'travel'],
    ],
    ['Podstawa, stopień i wysługa', ['base', 'rank', 'years', 'service']],
  ];
  const pair = [left, right] as const;
  const short = { sg: 'SG', pol: 'Policja', sop: 'SOP' };
  const lines: [string, (r: (typeof results)[typeof left]) => number][] = [
    ['Brutto', (r) => r.grossMonthly],
    ['Zdrowotna', (r) => r.healthInsurance],
    ['Średni PIT', (r) => r.pitTax],
    ['Mieszkaniowe', (r) => r.housingAllowance],
    ['Inne świadczenia netto', (r) => r.free - r.housingAllowance],
  ];
  return (
    <div className="pay space-y-4">
      <header>
        <p className="flex items-center gap-2 text-secondary">
          <Wallet size={16} /> Uposażenie mundurowe · stawki 2026
        </p>
        <h1 className="text-2xl font-bold mt-1">Kalkulator wynagrodzeń</h1>
      </header>
      <div className="sections">
        {([...agencies, 'compare', 'career'] as const).map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {names[t]}
          </button>
        ))}
      </div>
      {tab === 'career' ? (
        <CareerView form={form} onChange={onChange} />
      ) : tab === 'sop' ? (
        <AgencyPanel
          key={tab}
          agency={tab}
          form={form}
          onChange={onChange}
          r={results[tab]}
        />
      ) : tab === 'compare' ? (
        <>
          <section className="card p-4 space-y-3">
            <div className="pay-grid">
              {pair.map((current, i) => (
                <label key={i}>
                  Formacja {i + 1}
                  <select
                    value={current}
                    onChange={(e) => {
                      const next = e.target.value as Force | Agency;
                      if (next === (i ? left : right)) {
                        setLeft(right);
                        setRight(left);
                      } else (i ? setRight : setLeft)(next);
                    }}
                  >
                    {agencies.map((a) => (
                      <option key={a} value={a}>
                        {short[a]}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <fieldset className="min-w-0 space-y-2">
              <legend className="font-semibold">Wspólne ustawienia</legend>
              <label>
                Miasto lub powiat
                <select
                  value={shared.county}
                  onChange={(e) =>
                    updateShared({ county: e.target.value, amounts: undefined })
                  }
                >
                  <CountyOptions />
                </select>
              </label>
              <div className="pay-grid">
                <label>
                  Wiek i ulga PIT
                  <select
                    value={shared.young ? 'young' : 'adult'}
                    onChange={(e) =>
                      updateShared({ young: e.target.value === 'young' })
                    }
                  >
                    <option value="young">Do 26. urodzin</option>
                    <option value="adult">26 lat i więcej</option>
                  </select>
                </label>
                <Field
                  label="Staż w latach"
                  value={shared.years}
                  max={60}
                  step={0.5}
                  change={(years) => updateShared({ years })}
                />
              </div>
              <small>
                Wspólne ustawienia dotyczą tylko porównania. Przed 26.
                urodzinami uwzględniamy ulgę dla młodych.
              </small>
            </fieldset>
            <div className="pay-match" aria-live="polite">
              {(['totalMonthlyTakeHome', 'annual'] as const).map((metric) => {
                const monthly = metric === 'totalMonthlyTakeHome';
                const diff =
                  Math.round(results[left][metric] * 100) -
                  Math.round(results[right][metric] * 100);
                return (
                  <div key={metric}>
                    <h3>
                      {monthly
                        ? 'Na rękę w miesiącu służby'
                        : 'Łącznie netto za rok'}
                    </h3>
                    <div className="pay-grid">
                      {pair.map((id) => (
                        <div key={id}>
                          <span>
                            {short[id]}
                            {!monthly && ' · ' + results[id].months + ' mies.'}
                          </span>
                          <strong>{pln(results[id][metric])}</strong>
                        </div>
                      ))}
                    </div>
                    <p>
                      {diff === 0
                        ? 'Obie kwoty są równe'
                        : short[diff > 0 ? left : right] +
                          ' · o ' +
                          pln(Math.abs(diff) / 100) +
                          ' więcej'}
                    </p>
                  </div>
                );
              })}
            </div>
            {results[left].months !== results[right].months && (
              <p className="pay-warning">
                Różna liczba miesięcy służby wpływa na wynik roczny. Sprawdź
                okresy w ustawieniach poniżej.
              </p>
            )}
            <table className="pay-table">
              <caption>Składniki wynagrodzenia w zł</caption>
              <thead>
                <tr>
                  <th scope="col">Miesięcznie</th>
                  {pair.map((id) => (
                    <th key={id} scope="col">
                      {short[id]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lines.map(([label, read]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {pair.map((id) => (
                      <td key={id}>
                        {read(results[id]).toLocaleString('pl-PL', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <small>
              Mieszkaniowe jest już wliczone w kwotę na rękę. Wynik roczny
              uwzględnia też nagrody i wypłaty jednorazowe.
            </small>
          </section>
          <div className="space-y-2">
            <h3>Ustawienia formacji</h3>
            <small>
              Uprawnienia i dodatki ustaw osobno. Ręczna korekta mieszkaniówki
              dotyczy porównania do zmiany miasta.
            </small>
            <div className="grid gap-3 md:grid-cols-2 items-start">
              {pair.map((current) => (
                <details className="card pay-compare min-w-0" key={current}>
                  <summary>
                    {names[current]}
                    <ChevronDown size={17} />
                  </summary>
                  <fieldset
                    className="min-w-0 space-y-2"
                    aria-label={names[current]}
                  >
                    <ComparisonSettings
                      service={current}
                      form={form}
                      onChange={onChange}
                      result={results[current]}
                    />
                  </fieldset>
                </details>
              ))}
            </div>
          </div>
          <details className="card p-4">
            <summary>
              Progi PIT i szczegółowe rozliczenia
              <ChevronDown size={17} />
            </summary>
            <div className="grid gap-4 md:grid-cols-2 mt-3">
              {pair.map((id) => (
                <Summary key={id} r={results[id]} title={names[id]} />
              ))}
            </div>
          </details>
        </>
      ) : (
        <div className="pay-layout" key={key}>
          <Summary r={r} title={names[key]} />
          <div className="space-y-3 min-w-0">
            <section className="card p-4 space-y-3">
              <h3>Profil służby</h3>
              <small>Przykłady zastępują ustawienia tej formacji.</small>
              <div className="flex flex-wrap gap-2">
                {(sg
                  ? [
                      ['start', 'SG start'],
                      ['border', 'POSG · granica'],
                      ['after', 'Po kursie'],
                    ]
                  : [
                      ['course', 'Kursant'],
                      ['ksp', 'KSP'],
                      ['opp', 'OPP Warszawa'],
                    ]
                ).map(([id, t]) => (
                  <button
                    className="pay-btn"
                    key={id}
                    onClick={() => preset(id)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <StudyPresets
                student={{
                  amount: calculate(student, key).totalMonthlyTakeHome,
                  description: sg
                    ? 'WSSG · I rok, szeregowy SG, gr. 01'
                    : 'Akademia Policji · I rok, posterunkowy, gr. 1',
                }}
                graduate={{
                  amount: calculate(graduate, key).totalMonthlyTakeHome,
                  description: sg
                    ? 'Asystent · młodszy chorąży SG, gr. 05, 3 lata służby'
                    : 'Specjalista · podkomisarz, gr. 6, 4 lata służby',
                }}
                note="Studia mundurowe. Po studiach zakładamy wymagane egzaminy i mianowanie. Dodatek służbowy jest przykładowy. Podczas studiów mieszkaniowe jest wyłączone. Po studiach sprawdź prawo do świadczenia i wybór miasta."
                apply={(stage) =>
                  onChange(stage === 'student' ? student : graduate)
                }
              />
              <div className="pay-grid">
                <label>
                  Służba
                  <select
                    value={
                      sg
                        ? form.sg.category
                        : r.permanent
                          ? 'stala'
                          : 'przygotowawcza'
                    }
                    onChange={(e) =>
                      sg
                        ? patch(
                            {},
                            {
                              category: e.target
                                .value as SalaryFormState['sg']['category'],
                              groupId:
                                e.target.value !== 'stala' && +f.groupId > 17
                                  ? '17'
                                  : f.groupId,
                            },
                          )
                        : patch({ permanent: e.target.value === 'stala' })
                    }
                  >
                    <option value="przygotowawcza">Przygotowawcza</option>
                    <option value="stala">Stała</option>
                    {sg && <option value="kontraktowa">Kontraktowa</option>}
                  </select>
                </label>
                <label>
                  Grupa
                  <select
                    value={f.groupId}
                    onChange={(e) =>
                      patch({ column: undefined }, { groupId: e.target.value })
                    }
                  >
                    {groups
                      .filter((g) => !sg || r.permanent || +g.id < 18)
                      .map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.label}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Stopień
                  <select
                    value={f.rankId}
                    onChange={(e) => patch({}, { rankId: e.target.value })}
                  >
                    {ranks.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </label>
                {!sg && (
                  <label>
                    Kolumna zaszeregowania
                    <select
                      value={r.column}
                      onChange={(e) => patch({ column: +e.target.value })}
                    >
                      {(policeGroups[f.groupId] ?? []).map((v, i) =>
                        v ? (
                          <option key={i} value={i}>
                            {'ABCD'[i]} · {v}
                          </option>
                        ) : null,
                      )}
                    </select>
                  </label>
                )}
                <Field
                  label="Staż w latach"
                  value={r.years}
                  max={60}
                  step={0.5}
                  change={(years) => patch({ years })}
                />
                <Field
                  label="Miesiące służby w roku"
                  value={r.months}
                  min={1}
                  max={12}
                  step={1}
                  change={(months) => patch({ months })}
                />
                <Field
                  label="Baza obu formacji (zł)"
                  value={form.baseAmount}
                  change={(baseAmount) => onChange({ ...form, baseAmount })}
                />
              </div>
              <Toggle
                label="Ulga dla młodych · poniżej 26 lat"
                on={r.young}
                change={(young) => patch({ young })}
              />
            </section>
            {sections.map(([title, ids], index) => (
              <details className="card p-4" key={title} open={index < 2}>
                <summary>
                  {title}
                  <ChevronDown size={17} />
                </summary>
                {ids.map((id) => {
                  const item = r.items.find((i) => i.id === id);
                  if (!item) return null;
                  const override = b.overrides?.[id] !== undefined;
                  return (
                    <div className="pay-item" key={id}>
                      {id === 'home' && (
                        <>
                          <Toggle
                            label="Szkolenie, kwatera lub brak prawa"
                            on={!!b.quarters}
                            change={(quarters) => patch({ quarters })}
                          />
                          <label>
                            Powiat lub miasto do naliczenia świadczenia
                            <select
                              disabled={b.quarters}
                              value={housingCounty(
                                b.county,
                                form.housingAllowance || undefined,
                              )}
                              onChange={(e) =>
                                patch({
                                  county: e.target.value,
                                  overrides: reset(id),
                                  enabled: {
                                    ...b.enabled,
                                    home: !!e.target.value,
                                  },
                                })
                              }
                            >
                              <CountyOptions />
                            </select>
                          </label>
                        </>
                      )}
                      <div className="pay-row">
                        {item.blocked ? (
                          <span>{item.name} · niedostępne</span>
                        ) : (
                          <Toggle
                            label={item.name}
                            on={item.on}
                            change={(on) =>
                              patch({ enabled: { ...b.enabled, [id]: on } })
                            }
                          />
                        )}
                        <b>{pln(item.amount)}</b>
                      </div>
                      {r.skipped === item && (
                        <small className="pay-warning">
                          Pominięto przy zbiegu dodatków.
                        </small>
                      )}
                      {item.hint && <small>{item.hint}</small>}
                      {item.on && (
                        <>
                          {id === 'uniform' && (sg || r.permanent) && (
                            <>
                              <label>
                                Norma
                                <select
                                  value={
                                    !sg && r.norm === 'first'
                                      ? 'regular'
                                      : r.norm
                                  }
                                  onChange={(e) =>
                                    patch({ uniform: e.target.value })
                                  }
                                >
                                  <option value="regular">
                                    {sg
                                      ? 'Kolejne lata'
                                      : 'Prewencja / kontrterroryzm'}
                                  </option>
                                  {sg ? (
                                    <>
                                      <option value="first">
                                        Rok przyjęcia · wydanie w naturze
                                      </option>
                                      <option value="command">
                                        Komendant Główny / zastępca
                                      </option>
                                    </>
                                  ) : (
                                    <>
                                      <option value="traffic">
                                        Ruch drogowy, patrol, konwoje i pokrewne
                                      </option>
                                      <option value="crime">
                                        Kryminalna i wspomagająca
                                      </option>
                                    </>
                                  )}
                                </select>
                              </label>
                              {!sg && (
                                <Toggle
                                  label="Norma dla kobiet"
                                  on={!!b.female}
                                  change={(female) => patch({ female })}
                                />
                              )}
                            </>
                          )}
                          {id === 'holiday' && (
                            <Field
                              label="Uprawnione osoby"
                              min={1}
                              step={1}
                              value={b.people ?? 1}
                              change={(people) => patch({ people })}
                            />
                          )}
                          {id === 'trainer' && (
                            <>
                              <Field
                                label="Suma stawek instruktorskich (%)"
                                min={0}
                                step={1}
                                max={30}
                                value={b.trainerRate ?? 0}
                                change={(trainerRate) =>
                                  patch({ trainerRate, overrides: reset(id) })
                                }
                              />
                              <small>
                                Spadochroniarstwo (mistrzowska / I / II / III)
                                15 / 13 / 10 / 8%. Nurkowanie I klasy 13%,
                                pozostałe uprawnienia z tabeli 10%. Łącznie do
                                30%.
                              </small>
                            </>
                          )}
                          {id === 'field' && (
                            <Field
                              label="Dni w roku"
                              min={0}
                              step={1}
                              max={366}
                              value={b.fieldDays ?? 0}
                              change={(fieldDays) => patch({ fieldDays })}
                            />
                          )}
                          {id === 'air' && (
                            <label>
                              Próg nalotu (ogółem / dowódca)
                              <select
                                value={b.airRate ?? 0}
                                onChange={(e) =>
                                  patch({
                                    airRate: +e.target.value,
                                    overrides: reset(id),
                                  })
                                }
                              >
                                {[
                                  'Wybierz stawkę',
                                  '60% · mechanik' +
                                    (sg ? ' / operator / technik' : ''),
                                  '80% · do 350 h',
                                  '100% · ponad 350 / 100 h',
                                  '120% · ponad 500 / 300 h',
                                  '140% · ponad 1000 / 500 h',
                                  '160% · ponad 1500 / 700 h',
                                  '180% · ponad 2000 / 1000 h',
                                ].map((name, i) => (
                                  <option key={i} value={i ? 40 + i * 20 : 0}>
                                    {name}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                          {id === 'hours' && (
                            <Field
                              label="Godziny w roku"
                              value={b.hours ?? 0}
                              change={(hours) => patch({ hours })}
                            />
                          )}
                          {id === 'dog' && (
                            <Field
                              label="Liczba psów"
                              min={1}
                              step={1}
                              value={b.dogs ?? 1}
                              change={(dogs) => patch({ dogs })}
                            />
                          )}
                          {id === 'horse' && (
                            <Field
                              label="Liczba koni"
                              min={1}
                              step={1}
                              value={b.horses ?? 1}
                              change={(horses) => patch({ horses })}
                            />
                          )}
                          <div className="flex gap-2 items-end">
                            <Field
                              label={
                                (item.kind.toLowerCase().includes('free')
                                  ? 'Netto'
                                  : 'Brutto') +
                                (item.kind.startsWith('annual')
                                  ? ' / rok'
                                  : ' / mies.') +
                                (override ? ' · ręcznie' : '')
                              }
                              value={item.amount}
                              change={(v) =>
                                patch({
                                  overrides: { ...b.overrides, [id]: v },
                                })
                              }
                            />
                            {override && (
                              <button
                                className="pay-btn"
                                onClick={() => patch({ overrides: reset(id) })}
                              >
                                Przywróć {pln(item.auto)}
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </details>
            ))}
            <details className="card p-4">
              <summary>
                Własne pozycje ({extras.length})<ChevronDown size={17} />
              </summary>
              {extras.map((x, i) => (
                <div key={i} className="pay-item">
                  <label>
                    Nazwa
                    <input
                      value={x.name}
                      onChange={(e) => update(i, { name: e.target.value })}
                    />
                  </label>
                  <Field
                    label="Kwota (zł)"
                    value={x.amount}
                    change={(amount) => update(i, { amount })}
                  />
                  <Toggle
                    label="Miesięcznie (odznacz dla sumy rocznej)"
                    on={x.monthly}
                    change={(monthly) => update(i, { monthly })}
                  />
                  <Toggle
                    label="Kwota netto bez dalszych potrąceń"
                    on={x.net}
                    change={(net) => update(i, { net })}
                  />
                  <button
                    className="pay-btn"
                    onClick={() =>
                      patch({ extras: extras.filter((_, j) => i !== j) })
                    }
                  >
                    Usuń
                  </button>
                </div>
              ))}
              <button
                className="pay-btn mt-2"
                onClick={() =>
                  patch({
                    extras: [
                      ...extras,
                      { name: '', amount: 0, monthly: true, net: false },
                    ],
                  })
                }
              >
                + Dodaj pozycję
              </button>
            </details>
            <button className="pay-btn" onClick={() => onChange(defaults)}>
              <RotateCcw size={14} /> Reset obu formacji
            </button>
          </div>
        </div>
      )}
      {(tab === 'sg' || tab === 'pol') && (
        <details className="card p-4 space-y-3">
          <summary>
            Założenia i źródła stawek
            <ChevronDown size={17} />
          </summary>
          <p>
            Symulacja według stawek 2026, bez prognozy podwyżek na 2027.
            Mieszkaniowe od 1 lipca 2025 r. według powiatu (300 zł × mnożnik).
            Wybierz właściwe miejsce służby lub zamieszkania zgodnie z decyzją.
            Nie doliczamy automatycznie dawnego remontowego.
          </p>
          <p>
            Wynik zakłada stałe warunki przez podaną liczbę miesięcy. Trzynastkę
            przypisujemy do roku, za który przysługuje, choć wypłata zwykle
            następuje w kolejnym. Dla PIT według wypłat wpisz faktycznie
            otrzymaną kwotę. Własne dodatki nie wchodzą do podstawy nagród.
          </p>
          <p>
            Szacujemy PIT bez innych dochodów, z kosztami 250 zł za miesiąc i
            kwotą zmniejszającą 3600 zł rocznie. Składka zdrowotna wynosi 9%
            uposażenia z dodatkami, bez nagród i odrębnych świadczeń. Własne
            kwoty brutto rozliczamy tylko w PIT. Płatności netto pomijamy w PIT
            i składce. Przy szczególnych zwolnieniach użyj własnej kwoty netto.
            Faktyczne zaliczki mogą się różnić.
          </p>
          <div className="flex flex-wrap gap-3">
            {laws.map(([name, id]) => (
              <a
                key={id}
                href={'https://eli.gov.pl/eli/DU/' + id + '/ogl'}
                target="_blank"
                rel="noreferrer"
              >
                {name} · Dz.U. {id}
              </a>
            ))}
            <a
              href="https://www.podatki.gov.pl/pit/"
              target="_blank"
              rel="noreferrer"
            >
              Ministerstwo Finansów · PIT
            </a>
          </div>
        </details>
      )}
    </div>
  );
}
