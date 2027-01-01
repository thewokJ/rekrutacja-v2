import { ProgressTools } from '../components/ProgressTools';
import { useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { createDefaultState } from '../data/defaultPlans';
import { SG_UNITS } from '../data/units';
import { downloadJsonFile, parseImportedStateJson } from '../lib/storage';
import { todayIsoDate } from '../lib/scheduleGenerator';
import type { AgeGroup, AppState, Gender, SgUnitId, TargetPlan, ThemeMode } from '../types/app';

interface SettingsViewProps {
  state: AppState;
  onUpdateProfile: (patch: Partial<AppState['profile']>) => void;
  onReplaceState: (next: AppState) => void;
  onUpdatePersonalNotes: (notes: string) => void;
}

export function SettingsView({
  state,
  onUpdateProfile,
  onReplaceState,
  onUpdatePersonalNotes,
}: SettingsViewProps) {
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = parseImportedStateJson(text, createDefaultState());
    if (res.ok) {
      onReplaceState(res.state);
      setNotice({ type: 'ok', text: 'Kopia zapasowa została przywrócona!' });
    } else {
      setNotice({ type: 'err', text: res.error });
    }
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm('Czy na pewno chcesz zresetować wszystkie dane i przywrócić ustawienia domyślne?')) {
      onReplaceState(createDefaultState());
      setNotice({ type: 'ok', text: 'Przywrócono domyślne dane startowe.' });
    }
  };

  return (
    <div className="settings space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ustawienia i kopia danych</h1>
        <p className="text-sm text-secondary mt-1">
          Wszystkie dane zapisują się wyłącznie lokalnie w Twojej przeglądarce (offline / PWA).
        </p>
      </div>

      <ProgressTools state={state} replace={onReplaceState} />
      <section className="card p-4 sm:p-5 space-y-4">
        <h2 className="font-bold text-base">Profil kandydata</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-secondary">Wiek</span>
            <input
              type="number"
              inputMode="numeric"
              min={18}
              max={60}
              value={state.profile.age}
              onChange={(e) => {
                const age = Number(e.target.value) || 22;
                onUpdateProfile({ age, ageGroup: age <= 30 ? 'under30' : 'over31' });
              }}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-transparent text-sm font-mono"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-secondary">Płeć (normy TSF SG)</span>
            <select
              value={state.profile.gender}
              onChange={(e) => onUpdateProfile({ gender: e.target.value as Gender })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              <option value="M">Mężczyzna</option>
              <option value="K">Kobieta</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-secondary">Grupa wiekowa TSF SG</span>
            <select
              value={state.profile.ageGroup}
              onChange={(e) => onUpdateProfile({ ageGroup: e.target.value as AgeGroup })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              <option value="under30">do 30 lat</option>
              <option value="over31">od 31 lat</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-secondary">Priorytetowy Oddział SG</span>
            <select
              value={state.profile.primarySgUnit}
              onChange={(e) => onUpdateProfile({ primarySgUnit: e.target.value as SgUnitId })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              {(Object.keys(SG_UNITS) as SgUnitId[]).map((id) => (
                <option key={id} value={id}>
                  {SG_UNITS[id].code} — {SG_UNITS[id].name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-secondary">Aktywny termin SG</span>
            <select
              value={state.profile.targetPlan}
              onChange={(e) => onUpdateProfile({ targetPlan: e.target.value as TargetPlan })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              <option value="2027-03-08">Plan A · 8 marca 2027</option>
              <option value="2027-06-28">Plan B · 28 czerwca 2027</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-secondary">Motyw</span>
            <select
              value={state.profile.theme}
              onChange={(e) => onUpdateProfile({ theme: e.target.value as ThemeMode })}
              className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-subtle bg-[var(--surface-card)] text-sm"
            >
              <option value="light">Jasny</option>
              <option value="dark">Ciemny</option>
            </select>
          </label>
        </div>
      </section>

      <section className="card p-4 sm:p-5 space-y-3">
        <h2 className="font-bold text-base">Twoje notatki</h2>
        <textarea
          rows={4}
          placeholder="Zapisuj tu np. ważne aktualności polityczno-gospodarcze, ustalenia z rozmowy telefonicznej z NwOSG lub KSP..."
          value={state.personalNotes}
          onChange={(e) => onUpdatePersonalNotes(e.target.value)}
          className="w-full px-3 py-2.5 min-h-[112px] rounded-xl border border-subtle bg-transparent text-sm"
        />
      </section>

      <section className="card p-4 sm:p-5 space-y-4">
        <h2 className="font-bold text-base">Kopia zapasowa danych (JSON)</h2>
        <p className="text-sm text-secondary">Masz kopię z pierwszej wersji? Wczytaj plik JSON, żeby przenieść postępy. Import zastąpi bieżące dane w v2.</p>
        <p className="text-xs text-secondary">
          Regularnie pobieraj kopię zapasową, żeby nie stracić wyników testów, dziennika treningów i notatek
          przy czyszczeniu przeglądarki lub przenoszeniu na telefon.
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <button
            onClick={() => downloadJsonFile(state, `rekrutacja-sg-ksp-backup-${todayIsoDate()}.json`)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-sg-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" /> Eksportuj kopię JSON
          </button>
          <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-subtle hover:bg-[var(--surface-muted)] text-sm font-semibold cursor-pointer">
            <Upload className="w-4 h-4 shrink-0" /> Importuj kopię JSON
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button
            onClick={handleReset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-red-400/50 text-red-600 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" /> Resetuj dane
          </button>
        </div>
        {notice && (
          <div className={`text-xs font-semibold ${notice.type === 'ok' ? 'text-sg-700' : 'text-red-600'}`}>
            {notice.text}
          </div>
        )}
      </section>

      <section className="card p-4 sm:p-5 text-xs text-muted space-y-1">
        <div className="font-semibold text-[var(--text-primary)]">Źródła i zastrzeżenie</div>
        <p>
          Terminy przyjęć SG 2027 oparte o Decyzję nr 280 KGSG z 23.12.2026 r.; terminy Policji 2027 o
          komunikaty KGP; tabele sprawnościowe Policji o Dz.U. 2025 poz. 248. Zawsze potwierdź aktualne wymogi
          oraz bieżącą dostępność limitów bezpośrednio w wybranym oddziale (NwOSG / MOSG / POSG) lub KSP.
        </p>
      </section>
    </div>
  );
}
