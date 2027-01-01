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
  ChevronDown,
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

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] =
  [
    { id: 'dashboard', label: 'Dzisiaj', shortLabel: 'Dzisiaj', icon: LayoutDashboard },
    { id: 'knowledge', label: 'Nauka', shortLabel: 'Nauka', icon: BookOpen },
    { id: 'fitness', label: 'Trening', shortLabel: 'Trening', icon: Dumbbell },
    { id: 'guides', label: 'Porady i dokumenty', shortLabel: 'Porady', icon: Compass },
    { id: 'studies', label: 'Studia', shortLabel: 'Studia', icon: GraduationCap },
    { id: 'salary', label: 'Zarobki', shortLabel: 'Zarobki', icon: Wallet },
    { id: 'timeline', label: 'Terminarz', shortLabel: 'Terminarz', icon: ListChecks },
    { id: 'calendar', label: 'Kalendarz', shortLabel: 'Kalendarz', icon: Calendar },
    { id: 'settings', label: 'Ustawienia', shortLabel: 'Ustawienia', icon: Settings },
  ];

const MOBILE_PRIMARY_TABS: NavTab[] = ['dashboard', 'knowledge', 'fitness', 'calendar'];
const MOBILE_MORE_TABS: NavTab[] = ['guides', 'studies', 'salary', 'timeline', 'settings'];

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
    setMoreOpen(false);
    window.scrollTo(0, 0);
  }, [activeTab]);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') setMoreOpen(false);
    }
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  const link = (
    { id, label, shortLabel, icon: Icon }: (typeof NAV_ITEMS)[number],
    short = false,
  ) => (
    <button
      key={id}
      aria-current={activeTab === id ? 'page' : undefined}
      onClick={() => {
        setMoreOpen(false);
        onTabChange(id);
      }}
    >
      <Icon size={20} />
      {short ? shortLabel : label}
    </button>
  );
  const brand = (
    <button className="brand" onClick={() => onTabChange('dashboard')}>
      <img width="39" alt="" src={import.meta.env.BASE_URL + 'icon.svg'} />
      <span>
        Rekrutacja <b>2027</b>
      </span>
    </button>
  );
  return (
    <div className="shell">
      <aside className="rail">
        {brand}
        <nav className="links">
          <small>Przygotowania</small>
          {primaryItems.map((item) => link(item))}
          {link(NAV_ITEMS.find((item) => item.id === 'timeline')!)}
          <small>Informacje</small>
          {moreItems
            .filter((item) => !['timeline', 'settings'].includes(item.id))
            .map((item) => link(item))}
          {link(NAV_ITEMS.find((item) => item.id === 'settings')!)}
        </nav>
      </aside>
      <div className="workspace">
        <header className="toolbar">
          {brand}
          <span className="date">
            <Calendar size={17} />
            {new Date().toLocaleDateString('pl-PL', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          <label>
            <select
              aria-label="Formacja"
              value={formation}
              onChange={(e) => onFormationChange(e.target.value as Formation)}
            >
              <option value="both">SG + Policja</option>
              <option value="sg">Straż Graniczna</option>
              <option value="policja">Policja</option>
            </select>
            <ChevronDown size={15} />
          </label>
          {formation !== 'policja' && (
            <label className="plan">
              <select
                aria-label="Plan SG"
                value={targetPlan}
                onChange={(e) => onTargetPlanChange(e.target.value as TargetPlan)}
              >
                <option value="2027-03-08">Plan A</option>
                <option value="2027-06-28">Plan B</option>
              </select>
              <ChevronDown size={15} />
            </label>
          )}
          <button aria-label="Zmień motyw" onClick={onToggleTheme}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </header>
        <main key={activeTab}>{children}</main>
      </div>
      {moreOpen && (
        <div className="sheet" onClick={() => setMoreOpen(false)}>
          <nav className="links" aria-label="Pozostałe sekcje">
            {moreItems.map((item) => link(item))}
          </nav>
        </div>
      )}
      <nav className="dock">
        {primaryItems.map((item) => link(item, true))}
        <button
          aria-expanded={moreOpen}
          className={isMoreActive ? 'selected' : ''}
          onClick={() => setMoreOpen(!moreOpen)}
        >
          {moreOpen ? <X size={20} /> : <Menu size={20} />}Więcej
        </button>
      </nav>
    </div>
  );
}
