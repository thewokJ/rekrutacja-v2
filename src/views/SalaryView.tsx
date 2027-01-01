import { useState } from 'react';
import { ExternalLink, Info, RotateCcw, Wallet } from 'lucide-react';
import {
  BASE_AMOUNT_2026,
  DEFAULT_SALARY_FORM,
  POLICJA_GROUP_OPTIONS,
  POLICJA_RANK_OPTIONS,
  SALARY_REFERENCE_LINKS,
  SG_GROUP_OPTIONS,
  SG_RANK_OPTIONS,
  type SalaryFormState,
} from '../data/salaryTables';
import {
  calculatePoliceSalary,
  calculateSgSalary,
  formatPln,
  type SalaryBreakdown,
} from '../lib/salaryCalculator';

interface SalaryViewProps {
  form: SalaryFormState;
  onChange: (next: SalaryFormState) => void;
}

type SalaryTab = 'sg' | 'policja' | 'compare';

function numInput(raw: string): number {
  const n = Number(raw.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function BreakdownList({ data, accentClass }: { data: SalaryBreakdown; accentClass: string }) {
  const rows: { label: string; value: string; muted?: boolean; bold?: boolean }[] = [
    { label: 'Uposażenie zasadnicze (brutto)', value: formatPln(data.baseSalary) },
    {
      label: `Wysługa lat (${data.seniorityPercent}%)`,
      value: formatPln(data.seniorityAllowance),
      muted: data.seniorityAllowance === 0,
    },
    { label: 'Dodatek za stopień', value: formatPln(data.rankAllowance) },
    { label: 'Dodatek służbowy / funkcyjny', value: formatPln(data.serviceAllowance) },
    {
      label: 'Dodatek specjalny (graniczny / stołeczny)',
      value: formatPln(data.specialAllowance),
      muted: data.specialAllowance === 0,
    },
    {
      label: 'Inne dodatki (OPP / morski / lotniczy)',
      value: formatPln(data.otherAllowance),
      muted: data.otherAllowance === 0,
    },
    { label: 'Razem brutto / mies.', value: formatPln(data.grossMonthly), bold: true },
    { label: 'Składka zdrowotna (9%)', value: `− ${formatPln(data.healthInsurance)}` },
    {
      label: 'Zaliczka PIT (brak ZUS em.-rent.)',
      value: data.pitTax === 0 ? '0,00 zł (ulga <26)' : `− ${formatPln(data.pitTax)}`,
    },
  ];

  return (
    <div className="space-y-2 text-xs sm:text-sm">
      {rows.map((r) => (
        <div
          key={r.label}
          className={`flex items-center justify-between gap-3 py-1.5 border-b border-subtle last:border-0 ${
            r.bold ? 'font-bold pt-2.5' : r.muted ? 'text-muted' : ''
          }`}
        >
          <span className="min-w-0">{r.label}</span>
          <span className={`font-mono whitespace-nowrap shrink-0 ${r.bold ? accentClass : ''}`}>
            {r.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function SalaryView({ form, onChange }: SalaryViewProps) {
  const [tab, setTab] = useState<SalaryTab>('sg');

  const sgRes = calculateSgSalary(form);
  const polRes = calculatePoliceSalary(form);

  const updateSg = (patch: Partial<SalaryFormState['sg']>) =>
    onChange({ ...form, sg: { ...form.sg, ...patch } });
  const updatePol = (patch: Partial<SalaryFormState['pol']>) =>
    onChange({ ...form, pol: { ...form.pol, ...patch } });

  const applyPreset = (preset: 'sg_start' | 'sg_posg_border' | 'sg_after_course' | 'pol_ksp' | 'pol_opp') => {
    if (preset === 'sg_start') {
      setTab('sg');
      onChange({
        ...form,
        yearsOfService: 0,
        sg: {
          category: 'przygotowawcza',
          groupId: '01',
          rankId: 'szeregowy',
          serviceAllowance: 598,
          borderAllowance: 0,
          otherAllowance: 0,
        },
      });
    } else if (preset === 'sg_posg_border') {
      setTab('sg');
      onChange({
        ...form,
        yearsOfService: 0,
        sg: {
          category: 'przygotowawcza',
          groupId: '01',
          rankId: 'szeregowy',
          serviceAllowance: 598,
          borderAllowance: 450,
          otherAllowance: 0,
        },
      });
    } else if (preset === 'sg_after_course') {
      setTab('sg');
      onChange({
        ...form,
        sg: {
          category: 'przygotowawcza',
          groupId: '02',
          rankId: 'kapral',
          serviceAllowance: 650,
          borderAllowance: 0,
          otherAllowance: 0,
        },
      });
    } else if (preset === 'pol_ksp') {
      setTab('policja');
      onChange({
        ...form,
        yearsOfService: 0,
        pol: {
          groupId: '2',
          rankId: 'posterunkowy',
          serviceAllowance: 490,
          capitalAllowance: 250,
          otherAllowance: 0,
        },
      });
    } else if (preset === 'pol_opp') {
      setTab('policja');
      onChange({
        ...form,
        yearsOfService: 0,
        pol: {
          groupId: '2',
          rankId: 'posterunkowy',
          serviceAllowance: 500,
          capitalAllowance: 250,
          otherAllowance: 550,
        },
      });
    }
  };

  const activeRes = tab === 'policja' ? polRes : sgRes;
  const isPol = tab === 'policja';

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            <Wallet className="w-4 h-4 text-sg-600 dark:text-sg-500" />
            Uposażenie mundurowe
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Kalkulator wynagrodzeń — SG i Policja</h1>
          <p className="text-sm text-secondary mt-1">
            Kwota bazowa 2026: <strong className="font-mono">{BASE_AMOUNT_2026.toFixed(2).replace('.', ',')} zł</strong>{' '}
            (edytowalna) · brak składek ZUS em.-rent., tylko zdrowotna 9% + PIT (0% do 26 lat)
          </p>
        </div>

        <div className="flex flex-nowrap items-center p-1 rounded-xl surface-muted self-start max-w-full overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'sg', label: 'Straż Graniczna' },
              { id: 'policja', label: 'Policja (KSP)' },
              { id: 'compare', label: 'Porównanie' },
            ] as { id: SalaryTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? t.id === 'policja'
                    ? 'bg-pol-800 text-white'
                    : t.id === 'sg'
                      ? 'bg-sg-800 text-white'
                      : 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <span className="text-xs font-semibold text-muted whitespace-nowrap shrink-0">Presety:</span>
        <button
          onClick={() => applyPreset('sg_start')}
          className="px-3 py-1.5 min-h-[36px] rounded-lg surface-muted hover:opacity-90 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          SG Start (~5 946 zł netto &lt;26)
        </button>
        <button
          onClick={() => applyPreset('sg_posg_border')}
          className="px-3 py-1.5 min-h-[36px] rounded-lg surface-muted hover:opacity-90 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          SG POSG + graniczny
        </button>
        <button
          onClick={() => applyPreset('sg_after_course')}
          className="px-3 py-1.5 min-h-[36px] rounded-lg surface-muted hover:opacity-90 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          SG po podoficerskim
        </button>
        <button
          onClick={() => applyPreset('pol_ksp')}
          className="px-3 py-1.5 min-h-[36px] rounded-lg bg-pol-50 dark:bg-pol-800/25 text-pol-800 dark:text-pol-100 hover:opacity-90 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          KSP po szkoleniu
        </button>
        <button
          onClick={() => applyPreset('pol_opp')}
          className="px-3 py-1.5 min-h-[36px] rounded-lg bg-pol-50 dark:bg-pol-800/25 text-pol-800 dark:text-pol-100 hover:opacity-90 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          KSP OPP Warszawa
        </button>
        <button
          onClick={() => onChange(DEFAULT_SALARY_FORM)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-subtle text-xs text-muted hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Shared settings */}
      <div className="card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
        <label className="space-y-1 text-xs">
          <span className="font-semibold text-secondary">Kwota bazowa (zł)</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min={0}
            value={form.baseAmount}
            onChange={(e) => onChange({ ...form, baseAmount: numInput(e.target.value) })}
            className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm font-semibold"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-semibold text-secondary">Wysługa (pełne lata)</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={40}
            value={form.yearsOfService}
            onChange={(e) =>
              onChange({ ...form, yearsOfService: Math.min(40, Math.floor(numInput(e.target.value))) })
            }
            className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm font-semibold"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-semibold text-secondary">Świadczenie mieszkaniowe (nieopod.)</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="50"
            value={form.housingAllowance}
            onChange={(e) => onChange({ ...form, housingAllowance: numInput(e.target.value) })}
            className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm font-semibold"
          />
        </label>
        <label className="min-h-[44px] flex items-center gap-2.5 px-3 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] cursor-pointer text-xs sm:text-sm">
          <input
            type="checkbox"
            checked={form.under26}
            onChange={(e) => onChange({ ...form, under26: e.target.checked })}
            className="w-4 h-4 accent-sg-600 shrink-0"
          />
          <span className="font-medium">Ulga do 26 lat (0% PIT)</span>
        </label>
      </div>

      {/* SG or Policja Calculator */}
      {tab !== 'compare' ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
          {/* Form */}
          <section className="card p-4 sm:p-5 space-y-4 lg:col-span-3">
            <h2 className="font-bold text-base">
              Parametry — {isPol ? 'Policja (KSP)' : 'Straż Graniczna'}
            </h2>

            {!isPol ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span className="font-semibold text-secondary">Kategoria służby (SG)</span>
                  <select
                    value={form.sg.category}
                    onChange={(e) =>
                      updateSg({ category: e.target.value as 'przygotowawcza' | 'stala' })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-[var(--surface-card)] text-sm"
                  >
                    <option value="przygotowawcza">Kat. II — służba przygotowawcza / kontraktowa</option>
                    <option value="stala">Kat. I — służba stała (wyższy mnożnik ~+0,09)</option>
                  </select>
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Grupa zaszeregowania</span>
                  <select
                    value={form.sg.groupId}
                    onChange={(e) => updateSg({ groupId: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-[var(--surface-card)] text-sm"
                  >
                    {SG_GROUP_OPTIONS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label} (×{g.multiplier})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Stopień służbowy SG</span>
                  <select
                    value={form.sg.rankId}
                    onChange={(e) => updateSg({ rankId: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-[var(--surface-card)] text-sm"
                  >
                    {SG_RANK_OPTIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label} (×{r.multiplier})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Dodatek służbowy (zł brutto)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={form.sg.serviceAllowance}
                    onChange={(e) => updateSg({ serviceAllowance: numInput(e.target.value) })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Dodatek graniczny (zł brutto)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={form.sg.borderAllowance}
                    onChange={(e) => updateSg({ borderAllowance: numInput(e.target.value) })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span className="font-semibold text-secondary">Inne dodatki (np. morski / lotniczy, zł brutto)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={form.sg.otherAllowance}
                    onChange={(e) => updateSg({ otherAllowance: numInput(e.target.value) })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm"
                  />
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Grupa zaszeregowania</span>
                  <select
                    value={form.pol.groupId}
                    onChange={(e) => updatePol({ groupId: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-[var(--surface-card)] text-sm"
                  >
                    {POLICJA_GROUP_OPTIONS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label} (×{g.multiplier})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Stopień policyjny</span>
                  <select
                    value={form.pol.rankId}
                    onChange={(e) => updatePol({ rankId: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-[var(--surface-card)] text-sm"
                  >
                    {POLICJA_RANK_OPTIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label} (×{r.multiplier})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Dodatek służbowy / funkcyjny (zł brutto)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={form.pol.serviceAllowance}
                    onChange={(e) => updatePol({ serviceAllowance: numInput(e.target.value) })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-secondary">Dodatek stołeczny — KSP (zł brutto)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={form.pol.capitalAllowance}
                    onChange={(e) => updatePol({ capitalAllowance: numInput(e.target.value) })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm"
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span className="font-semibold text-secondary">Inne dodatki (np. OPP / terenowy, zł brutto)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={form.pol.otherAllowance}
                    onChange={(e) => updatePol({ otherAllowance: numInput(e.target.value) })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-subtle bg-transparent font-mono text-sm"
                  />
                </label>
              </div>
            )}
          </section>

          {/* Result card */}
          <section className="card p-4 sm:p-5 space-y-4 lg:col-span-2">
            <div
              className={`rounded-xl p-4 text-white space-y-1 ${
                isPol ? 'bg-pol-800' : 'bg-sg-800'
              }`}
            >
              <div className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">
                Na rękę miesięcznie {form.under26 ? '(ulga <26)' : ''}
              </div>
              <div className="font-mono text-3xl sm:text-4xl font-bold">
                {formatPln(activeRes.totalMonthlyTakeHome)}
              </div>
              <div className="text-xs text-white/80 flex flex-wrap justify-between gap-2 pt-1">
                <span>Brutto: {formatPln(activeRes.grossMonthly)}</span>
                <span>Rocznie (+13): {formatPln(activeRes.annualNetWith13th)}</span>
              </div>
              {activeRes.housingAllowance > 0 && (
                <div className="text-[11px] text-white/85 pt-0.5">
                  W tym mieszkaniowe: {formatPln(activeRes.housingAllowance)} (bez podatku)
                </div>
              )}
            </div>

            <BreakdownList
              data={activeRes}
              accentClass={
                isPol ? 'text-pol-800 dark:text-pol-100' : 'text-sg-700 dark:text-sg-500'
              }
            />
          </section>
        </div>
      ) : (
        /* Compare SG vs Policja */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="card p-4 sm:p-5 space-y-4 border-t-4 border-t-sg-800">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sg-700 dark:text-sg-500">
                Straż Graniczna
              </div>
              <div className="font-mono text-3xl font-bold mt-1">
                {formatPln(sgRes.totalMonthlyTakeHome)}
                <span className="text-xs font-sans font-normal text-muted"> / mies.</span>
              </div>
              <div className="text-xs text-secondary mt-0.5">
                Brutto: {formatPln(sgRes.grossMonthly)} · Rocznie z „13”: {formatPln(sgRes.annualNetWith13th)}
              </div>
            </div>
            <BreakdownList data={sgRes} accentClass="text-sg-700 dark:text-sg-500" />
          </div>

          <div className="card p-4 sm:p-5 space-y-4 border-t-4 border-t-pol-800">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-pol-800 dark:text-pol-100">
                Policja (KSP)
              </div>
              <div className="font-mono text-3xl font-bold mt-1">
                {formatPln(polRes.totalMonthlyTakeHome)}
                <span className="text-xs font-sans font-normal text-muted"> / mies.</span>
              </div>
              <div className="text-xs text-secondary mt-0.5">
                Brutto: {formatPln(polRes.grossMonthly)} · Rocznie z „13”: {formatPln(polRes.annualNetWith13th)}
              </div>
            </div>
            <BreakdownList data={polRes} accentClass="text-pol-800 dark:text-pol-100" />
          </div>
        </div>
      )}

      {/* Disclaimer & Reference Links */}
      <div className="card p-4 space-y-3 text-xs text-secondary">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
          <p>
            Kalkulator ma charakter szacunkowy (mnożniki stopni są ustawowe dla kwoty bazowej{' '}
            <strong className="font-mono">2 259,01 zł</strong> w 2026 r., natomiast mnożniki wyższych grup
            zaszeregowania i dodatki służbowe / graniczne / stołeczne mogą się różnić zależnie od stanowiska
            i jednostki). Roczna kwota zawiera szacowaną „trzynastkę” (~1× netto).
          </p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 border-t border-subtle">
          <span className="font-semibold text-[var(--text-primary)]">Zewnętrzne kalkulatory:</span>
          {SALARY_REFERENCE_LINKS.map((lnk) => (
            <a
              key={lnk.url}
              href={lnk.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sg-700 dark:text-sg-500 font-semibold hover:underline"
            >
              {lnk.label} <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
