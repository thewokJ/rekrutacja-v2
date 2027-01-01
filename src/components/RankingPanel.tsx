import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Sparkles, TrendingUp } from 'lucide-react';
import {
  NWOSG_BENCHMARK_2026_12_18,
  POLICJA_POINTS_CONFIG,
  RANKING_DISCLAIMER,
  SG_POINTS_CONFIG,
} from '../data/rankingRules';
import { scorePolicjaRanking, scoreSgRanking } from '../lib/rankingScoring';
import type { Formation, RankingProfile } from '../types/app';

interface RankingPanelProps {
  rankingProfile: RankingProfile;
  onChange: (next: RankingProfile) => void;
  sgTsfPoints: number;
  activeFormation: Formation;
}

export function RankingPanel({
  rankingProfile,
  onChange,
  sgTsfPoints,
  activeFormation,
}: RankingPanelProps) {
  const [panelTab, setPanelTab] = useState<'sg' | 'policja'>(
    activeFormation === 'policja' ? 'policja' : 'sg',
  );

  useEffect(() => {
    if (activeFormation === 'sg' || activeFormation === 'policja') {
      setPanelTab(activeFormation);
    }
  }, [activeFormation]);

  const sgRes = scoreSgRanking(rankingProfile, sgTsfPoints);
  const polRes = scorePolicjaRanking(rankingProfile);

  const updateSg = (patch: Partial<RankingProfile['sg']>) => {
    onChange({
      ...rankingProfile,
      sg: { ...rankingProfile.sg, ...patch },
    });
  };

  const updatePol = (patch: Partial<RankingProfile['pol']>) => {
    onChange({
      ...rankingProfile,
      pol: { ...rankingProfile.pol, ...patch },
    });
  };

  // NwOSG benchmark bar positions (%)
  const scaleMax = sgRes.max || 60;
  const bandStartPct = Math.min(100, (NWOSG_BENCHMARK_2026_12_18.minScore / scaleMax) * 100);
  const bandWidthPct = Math.min(
    100 - bandStartPct,
    ((NWOSG_BENCHMARK_2026_12_18.maxScore - NWOSG_BENCHMARK_2026_12_18.minScore) / scaleMax) * 100,
  );
  const scorePct = Math.min(100, (sgRes.total / scaleMax) * 100);

  const statusMeta =
    sgRes.nwosgStatus === 'strong'
      ? {
          label: 'Mocna pozycja (górna część listy)',
          badgeClass: 'bg-sg-100 text-sg-800 dark:bg-sg-500/20 dark:text-sg-100',
          icon: CheckCircle2,
        }
      : sgRes.nwosgStatus === 'competitive'
        ? {
            label: 'Konkurencyjny (w widełkach 26–40 pkt)',
            badgeClass: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-500',
            icon: TrendingUp,
          }
        : {
            label: 'Poniżej widełek listy z 18.12.2026',
            badgeClass: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
            icon: AlertCircle,
          };
  const StatusIcon = statusMeta.icon;

  return (
    <div className="space-y-4">
      {/* Formation Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-bold text-base">Kalkulator rankingu (orientacyjny)</h3>
          <p className="text-xs text-muted">
            Oszacuj swoją pozycję na liście rankingowej SG (NwOSG) oraz pulę punktów preferencyjnych KSP.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl surface-muted max-w-full overflow-x-auto no-scrollbar shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setPanelTab('sg')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              panelTab === 'sg' ? 'bg-sg-800 text-white' : 'text-secondary hover:text-[var(--text-primary)]'
            }`}
          >
            Straż Graniczna (NwOSG)
          </button>
          <button
            onClick={() => setPanelTab('policja')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              panelTab === 'policja' ? 'bg-pol-800 text-white' : 'text-secondary hover:text-[var(--text-primary)]'
            }`}
          >
            Policja (KSP)
          </button>
        </div>
      </div>

      {panelTab === 'sg' ? (
        <div className="space-y-4">
          {/* Score Hero + NwOSG Benchmark */}
          <div className="card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Szacowany wynik rankingowy SG
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-extrabold tabular-nums">{sgRes.total}</span>
                  <span className="text-sm text-muted font-medium">/ {sgRes.max} pkt</span>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusMeta.badgeClass}`}>
                <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                {statusMeta.label}
              </span>
            </div>

            {/* Visual NwOSG bar */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-secondary">
                <span className="font-semibold">{NWOSG_BENCHMARK_2026_12_18.label}</span>
                <span className="text-muted">
                  {NWOSG_BENCHMARK_2026_12_18.qualifiedCount} zakwalif. · {NWOSG_BENCHMARK_2026_12_18.minScore}–{NWOSG_BENCHMARK_2026_12_18.maxScore} pkt · limit{' '}
                  {NWOSG_BENCHMARK_2026_12_18.marchSlots} miejsc (marzec)
                </span>
              </div>
              <div className="relative h-5 rounded-full surface-muted overflow-visible border border-subtle">
                {/* Qualified band */}
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-amber-500/30 border border-amber-500/60"
                  style={{ left: `${bandStartPct}%`, width: `${bandWidthPct}%` }}
                  title="Widełki listy NwOSG 18.12.2026: 26–40 pkt"
                />
                {/* Candidate marker */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-7 rounded-md bg-sg-600 dark:bg-sg-500 border-2 border-[var(--surface-card)] shadow-md transition-all duration-300"
                  style={{ left: `${scorePct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-muted tabular-nums">
                <span>0 pkt</span>
                <span>{NWOSG_BENCHMARK_2026_12_18.minScore} pkt (dół listy)</span>
                <span>{NWOSG_BENCHMARK_2026_12_18.maxScore} pkt (góra)</span>
                <span>{scaleMax} pkt</span>
              </div>
            </div>
          </div>

          {/* Inputs + Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="card p-4 sm:p-5 space-y-4">
              <h4 className="font-bold text-sm">Twoje dane (SG)</h4>

              <div className="space-y-1.5">
                <label htmlFor="sg-know-input" className="text-xs font-semibold text-secondary block">
                  Test wiedzy SG (0–{SG_POINTS_CONFIG.knowledgeMax} pkt)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="sg-know-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={SG_POINTS_CONFIG.knowledgeMax}
                    value={rankingProfile.sg.knowledgeScore}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const n = raw === '' ? 0 : Number(raw);
                      if (!Number.isFinite(n)) return;
                      updateSg({
                        knowledgeScore: Math.max(0, Math.min(SG_POINTS_CONFIG.knowledgeMax, Math.round(n))),
                      });
                    }}
                    className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm font-mono font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-sg-500/50"
                  />
                  <span className="text-xs font-semibold text-muted whitespace-nowrap shrink-0">
                    / {SG_POINTS_CONFIG.knowledgeMax} pkt
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sg-int-input" className="text-xs font-semibold text-secondary block">
                  Rozmowa kwalifikacyjna (szac. 0–{SG_POINTS_CONFIG.interviewMax} pkt)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="sg-int-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={SG_POINTS_CONFIG.interviewMax}
                    value={rankingProfile.sg.interviewEstimate}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const n = raw === '' ? 0 : Number(raw);
                      if (!Number.isFinite(n)) return;
                      updateSg({
                        interviewEstimate: Math.max(0, Math.min(SG_POINTS_CONFIG.interviewMax, Math.round(n))),
                      });
                    }}
                    className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm font-mono font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-sg-500/50"
                  />
                  <span className="text-xs font-semibold text-muted whitespace-nowrap shrink-0">
                    / {SG_POINTS_CONFIG.interviewMax} pkt
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl px-3.5 py-2.5 surface-muted border border-subtle text-xs">
                <span className="text-secondary font-medium">TSF SG (z kalkulatora sprawności)</span>
                <span className="font-bold text-sg-800 dark:text-sg-100 tabular-nums">
                  {sgTsfPoints} / {SG_POINTS_CONFIG.tsfMax} pkt
                </span>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sg-edu" className="text-xs font-semibold text-secondary block">
                  Wykształcenie
                </label>
                <select
                  id="sg-edu"
                  value={rankingProfile.sg.education}
                  onChange={(e) => updateSg({ education: e.target.value as RankingProfile['sg']['education'] })}
                  className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-sg-500/50"
                >
                  {(Object.keys(SG_POINTS_CONFIG.education) as RankingProfile['sg']['education'][]).map((k) => (
                    <option key={k} value={k}>
                      {SG_POINTS_CONFIG.education[k].label} (+{SG_POINTS_CONFIG.education[k].points} pkt)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sg-lang" className="text-xs font-semibold text-secondary block">
                  Język obcy
                </label>
                <select
                  id="sg-lang"
                  value={rankingProfile.sg.foreignLang}
                  onChange={(e) => updateSg({ foreignLang: e.target.value as RankingProfile['sg']['foreignLang'] })}
                  className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-sg-500/50"
                >
                  {(Object.keys(SG_POINTS_CONFIG.foreignLang) as RankingProfile['sg']['foreignLang'][]).map((k) => (
                    <option key={k} value={k}>
                      {SG_POINTS_CONFIG.foreignLang[k].label} (+{SG_POINTS_CONFIG.foreignLang[k].points} pkt)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sg-lic" className="text-xs font-semibold text-secondary block">
                  Prawo jazdy
                </label>
                <select
                  id="sg-lic"
                  value={rankingProfile.sg.drivingLicense}
                  onChange={(e) =>
                    updateSg({ drivingLicense: e.target.value as RankingProfile['sg']['drivingLicense'] })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-sg-500/50"
                >
                  {(Object.keys(SG_POINTS_CONFIG.drivingLicense) as RankingProfile['sg']['drivingLicense'][]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {SG_POINTS_CONFIG.drivingLicense[k].label} (+{SG_POINTS_CONFIG.drivingLicense[k].points} pkt)
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold text-secondary">Dodatkowe punkty</div>
                {(
                  [
                    ['rescueOrFirstAid', SG_POINTS_CONFIG.bonuses.rescueOrFirstAid],
                    ['instructorOrSport', SG_POINTS_CONFIG.bonuses.instructorOrSport],
                    ['militaryOrWot', SG_POINTS_CONFIG.bonuses.militaryOrWot],
                  ] as const
                ).map(([key, meta]) => (
                  <label
                    key={key}
                    className="min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-xs sm:text-sm">
                      <input
                        type="checkbox"
                        checked={rankingProfile.sg[key]}
                        onChange={(e) => updateSg({ [key]: e.target.checked })}
                        className="w-4 h-4 accent-sg-600 rounded shrink-0"
                      />
                      <span>{meta.label}</span>
                    </span>
                    <span className="text-xs font-bold text-sg-800 dark:text-sg-100 whitespace-nowrap">
                      +{meta.points} pkt
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="card p-4 sm:p-5 space-y-3">
                <h4 className="font-bold text-sm">Rozbicie punktów SG</h4>
                <div className="space-y-2.5">
                  {sgRes.breakdown.map((item) => {
                    const pct = item.max > 0 ? Math.min(100, (item.points / item.max) * 100) : 0;
                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-secondary truncate">{item.label}</span>
                          <span className="font-bold tabular-nums shrink-0">
                            {item.points}/{item.max}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full surface-muted overflow-hidden">
                          <div className="h-full bg-sg-600 dark:bg-sg-500 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Jak szybko zyskać punkty?
                </div>
                <ul className="space-y-2 text-xs text-secondary leading-relaxed">
                  {sgRes.suggestions.map((s) => (
                    <li key={s} className="flex gap-2">
                      <span className="text-sg-500 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Policja Score Hero */}
          <div className="card p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Test wiedzy + preferencje (KSP)
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-extrabold tabular-nums">{polRes.total}</span>
                  <span className="text-sm text-muted font-medium">/ {polRes.max} pkt</span>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-pol-100 text-pol-800 dark:bg-pol-700/30 dark:text-pol-100">
                TSF (0–60) i rozmowa (0–60) osobno
              </span>
            </div>
            <div className="h-2.5 rounded-full surface-muted overflow-hidden mt-2">
              <div
                className="h-full bg-pol-800 dark:bg-pol-700 transition-all duration-300"
                style={{ width: `${Math.min(100, (polRes.total / (polRes.max || 1)) * 100)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="card p-4 sm:p-5 space-y-4">
              <h4 className="font-bold text-sm">Twoje dane (Policja / KSP)</h4>

              <div className="space-y-1.5">
                <label htmlFor="pol-know-input" className="text-xs font-semibold text-secondary block">
                  Test wiedzy Policji (0–{POLICJA_POINTS_CONFIG.knowledgeMax} pkt)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="pol-know-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={POLICJA_POINTS_CONFIG.knowledgeMax}
                    value={rankingProfile.pol.knowledgeScore}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const n = raw === '' ? 0 : Number(raw);
                      if (!Number.isFinite(n)) return;
                      updatePol({
                        knowledgeScore: Math.max(0, Math.min(POLICJA_POINTS_CONFIG.knowledgeMax, Math.round(n))),
                      });
                    }}
                    className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm font-mono font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-pol-700/50"
                  />
                  <span className="text-xs font-semibold text-muted whitespace-nowrap shrink-0">
                    / {POLICJA_POINTS_CONFIG.knowledgeMax} pkt
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pol-edu" className="text-xs font-semibold text-secondary block">
                  Wykształcenie
                </label>
                <select
                  id="pol-edu"
                  value={rankingProfile.pol.education}
                  onChange={(e) => updatePol({ education: e.target.value as RankingProfile['pol']['education'] })}
                  className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-pol-700/50"
                >
                  {(Object.keys(POLICJA_POINTS_CONFIG.education) as RankingProfile['pol']['education'][]).map((k) => (
                    <option key={k} value={k}>
                      {POLICJA_POINTS_CONFIG.education[k].label} (+{POLICJA_POINTS_CONFIG.education[k].points} pkt)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pol-lic" className="text-xs font-semibold text-secondary block">
                  Prawo jazdy
                </label>
                <select
                  id="pol-lic"
                  value={rankingProfile.pol.drivingLicense}
                  onChange={(e) =>
                    updatePol({ drivingLicense: e.target.value as RankingProfile['pol']['drivingLicense'] })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-subtle bg-[var(--surface-card)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-pol-700/50"
                >
                  {(Object.keys(POLICJA_POINTS_CONFIG.drivingLicense) as RankingProfile['pol']['drivingLicense'][]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {POLICJA_POINTS_CONFIG.drivingLicense[k].label} (+{POLICJA_POINTS_CONFIG.drivingLicense[k].points} pkt)
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold text-secondary">Dodatkowe punkty (Dz.U. 2025 poz. 248)</div>
                {(
                  [
                    ['rescueOrFirstAid', POLICJA_POINTS_CONFIG.bonuses.rescueOrFirstAid],
                    ['instructorOrSport', POLICJA_POINTS_CONFIG.bonuses.instructorOrSport],
                    ['martialArtsOrShoot', POLICJA_POINTS_CONFIG.bonuses.martialArtsOrShoot],
                  ] as const
                ).map(([key, meta]) => (
                  <label
                    key={key}
                    className="min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-subtle hover:bg-[var(--surface-muted)] transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-xs sm:text-sm">
                      <input
                        type="checkbox"
                        checked={rankingProfile.pol[key]}
                        onChange={(e) => updatePol({ [key]: e.target.checked })}
                        className="w-4 h-4 accent-pol-700 rounded shrink-0"
                      />
                      <span>{meta.label}</span>
                    </span>
                    <span className="text-xs font-bold text-pol-800 dark:text-pol-100 whitespace-nowrap">
                      +{meta.points} pkt
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="card p-4 sm:p-5 space-y-3">
                <h4 className="font-bold text-sm">Rozbicie punktów KSP</h4>
                <div className="space-y-2.5">
                  {polRes.breakdown.map((item) => {
                    const pct = item.max > 0 ? Math.min(100, (item.points / item.max) * 100) : 0;
                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-secondary truncate">{item.label}</span>
                          <span className="font-bold tabular-nums shrink-0">
                            {item.points}/{item.max}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full surface-muted overflow-hidden">
                          <div className="h-full bg-pol-800 dark:bg-pol-700 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Wskazówki pod KSP
                </div>
                <ul className="space-y-2 text-xs text-secondary leading-relaxed">
                  {polRes.suggestions.map((s) => (
                    <li key={s} className="flex gap-2">
                      <span className="text-pol-700 dark:text-pol-100 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-subtle surface-muted p-3.5 text-[11px] sm:text-xs text-muted leading-relaxed">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
        <p>{RANKING_DISCLAIMER}</p>
      </div>
    </div>
  );
}
