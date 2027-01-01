import { useEffect, useState, type ReactNode } from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  Dumbbell,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  Settings,
  Shield,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import type { Formation, NavTab, TargetPlan, ThemeMode } from '../types/app';

interface LayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  formation: Formation;
  onFormationChange: (f: Formation) => void;
  targetPlan: TargetPlan;
  onTargetPlanChange: (p: TargetPlan) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Pulpit', shortLabel: 'Pulpit', icon: LayoutDashboard },
  { id: 'knowledge', label: 'Test wiedzy', shortLabel: 'Wiedza', icon: BookOpen },
  { id: 'fitness', label: 'Sprawność fizyczna', shortLabel: 'Sprawność', icon: Dumbbell },
  { id: 'guides', label: 'Porady i dokumenty', shortLabel: 'Porady', icon: Compass },
  { id: 'studies', label: 'Studia', shortLabel: 'Studia', icon: GraduationCap },
  { id: 'salary', label: 'Zarobki', shortLabel: 'Zarobki', icon: Wallet },
  { id: 'timeline', label: 'Terminarz', shortLabel: 'Terminarz', icon: ListChecks },
  { id: 'calendar', label: 'Kalendarz', shortLabel: 'Kalendarz', icon: Calendar },
  { id: 'settings', label: 'Ustawienia', shortLabel: 'Ustawienia', icon: Settings },
];

const MOBILE_PRIMARY_TABS: NavTab[] = ['dashboard', 'knowledge', 'fitness', 'guides'];
const MOBILE_MORE_TABS: NavTab[] = ['studies', 'salary', 'timeline', 'calendar', 'settings'];

export function Layout({
  activeTab,
  onTabChange,
  formation,
  onFormationChange,
  targetPlan,
  onTargetPlanChange,
  theme,
  onToggleTheme,
  children,
}: LayoutProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems = NAV_ITEMS.filter((item) => MOBILE_PRIMARY_TABS.includes(item.id));
  const moreItems = NAV_ITEMS.filter((item) => MOBILE_MORE_TABS.includes(item.id));
  const isMoreActive = moreOpen || MOBILE_MORE_TABS.includes(activeTab);

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moreOpen]);

  const handleMobileNav = (tab: NavTab) => {
    onTabChange(tab);
    setMoreOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-subtle bg-[var(--surface-card)]">
        <div className="px-5 py-5 border-b border-subtle flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sg-800 text-amber-100 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm tracking-tight leading-tight">Rekrutacja 2027</div>
            <div className="text-xs text-muted truncate">SG (NwOSG) · KSP</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-sg-800 text-white dark:bg-sg-600'
                    : 'text-secondary hover:bg-[var(--surface-muted)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-subtle space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Cel główny SG
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl surface-muted">
            <button
              onClick={() => onTargetPlanChange('2027-03-08')}
              className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                targetPlan === '2027-03-08'
                  ? 'bg-[var(--surface-card)] text-sg-800 dark:text-sg-100 shadow-xs'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              8 mar
            </button>
            <button
              onClick={() => onTargetPlanChange('2027-06-28')}
              className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                targetPlan === '2027-06-28'
                  ? 'bg-[var(--surface-card)] text-amber-600 dark:text-amber-500 shadow-xs'
                  : 'text-secondary hover:text-[var(--text-primary)]'
              }`}
            >
              28 cze
            </button>
          </div>
          <button
            onClick={onToggleTheme}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-subtle text-xs font-medium text-secondary hover:bg-[var(--surface-muted)] transition cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            {theme === 'light' ? 'Motyw ciemny' : 'Motyw jasny'}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 pt-[env(safe-area-inset-top)] border-b border-subtle bg-[var(--surface-card)]/92 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 lg:hidden min-w-0">
              <div className="w-8 h-8 rounded-lg bg-sg-800 text-amber-100 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm truncate">
                Rekrutacja<span className="hidden min-[390px]:inline"> 2027</span>
              </span>
            </div>

            {/* Formation Switcher */}
            <div className="flex items-center gap-0.5 sm:gap-1 p-1 rounded-xl surface-muted shrink-0">
              {(
                [
                  { id: 'both', label: 'Obie' },
                  { id: 'sg', label: 'SG' },
                  { id: 'policja', label: 'KSP' },
                ] as { id: Formation; label: string }[]
              ).map((opt) => {
                const active = formation === opt.id;
                const activeClass =
                  opt.id === 'policja'
                    ? 'bg-pol-800 text-white'
                    : opt.id === 'sg'
                      ? 'bg-sg-800 text-white'
                      : 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs';
                return (
                  <button
                    key={opt.id}
                    onClick={() => onFormationChange(opt.id)}
                    className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                      active ? activeClass : 'text-secondary hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-muted">
              <span>M · do 30 lat ·</span>
              <span className="font-semibold text-[var(--text-primary)]">
                Cel: {targetPlan === '2027-03-08' ? '8 marca 2027 (Plan A)' : '28 czerwca 2027 (Plan B)'}
              </span>
            </div>

            <button
              onClick={onToggleTheme}
              aria-label="Przełącz motyw"
              className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-subtle text-secondary hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-7 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile "Więcej" Bottom Sheet */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Więcej opcji"
        >
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMoreOpen(false)}
          />
          <div className="relative z-10 rounded-t-2xl border-t border-subtle bg-[var(--surface-card)] px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl space-y-4">
            <div className="w-10 h-1 rounded-full bg-[var(--surface-border)] mx-auto" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold tracking-tight">Więcej opcji</span>
              <button
                onClick={() => setMoreOpen(false)}
                aria-label="Zamknij menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-secondary hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleMobileNav(item.id)}
                    className={`w-full min-h-[48px] flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-sg-800 text-white dark:bg-sg-600'
                        : 'text-[var(--text-primary)] surface-muted hover:opacity-90'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-subtle space-y-3">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Cel główny SG
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl surface-muted">
                  <button
                    onClick={() => onTargetPlanChange('2027-03-08')}
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                      targetPlan === '2027-03-08'
                        ? 'bg-[var(--surface-card)] text-sg-800 dark:text-sg-100 shadow-xs'
                        : 'text-secondary hover:text-[var(--text-primary)]'
                    }`}
                  >
                    8 mar (Plan A)
                  </button>
                  <button
                    onClick={() => onTargetPlanChange('2027-06-28')}
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                      targetPlan === '2027-06-28'
                        ? 'bg-[var(--surface-card)] text-amber-600 dark:text-amber-500 shadow-xs'
                        : 'text-secondary hover:text-[var(--text-primary)]'
                    }`}
                  >
                    28 cze (Plan B)
                  </button>
                </div>
              </div>

              <button
                onClick={onToggleTheme}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-subtle text-sm font-medium text-secondary hover:bg-[var(--surface-muted)] transition cursor-pointer"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                {theme === 'light' ? 'Przełącz na motyw ciemny' : 'Przełącz na motyw jasny'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Nawigacja mobilna"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 pb-[env(safe-area-inset-bottom)] border-t border-subtle bg-[var(--surface-card)]/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-5 h-16 px-1">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleMobileNav(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition cursor-pointer ${
                  active ? 'text-sg-800 dark:text-sg-100' : 'text-muted'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate max-w-full px-0.5 leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
          <button
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition cursor-pointer ${
              isMoreActive ? 'text-sg-800 dark:text-sg-100' : 'text-muted'
            }`}
          >
            <Menu className="w-5 h-5 shrink-0" />
            <span className="truncate max-w-full px-0.5 leading-none">Więcej</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
