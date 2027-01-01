import { useState } from 'react';
import { createPortal } from 'react-dom';
import { mergeProgress, progressFile, progressStats } from '../lib/progress';
import { downloadJsonFile } from '../lib/storage';
import { todayIsoDate } from '../lib/scheduleGenerator';
import { downloadIcsFile } from '../lib/icsExport';
import type { AppState } from '../types/app';
import '../views/salary.css';

export function ProgressTools({
  state,
  replace,
}: {
  state: AppState;
  replace: (s: AppState) => void;
}) {
  const [message, setMessage] = useState('');
  const stats = progressStats(state);
  const badges = stats.awards.filter(([, got]) => got).map(([name]) => name);
  const today = todayIsoDate();
  const exams = state.quizAttempts.filter((q) => q.mode === 'exam');
  const pending = state.calendarEvents.filter(
    (e) => !e.done && e.date >= today,
  );
  const report = (
    <article className="progress-report">
      <h1>Raport przygotowań · {today}</h1>
      <p>
        Poziom {stats.level} · {stats.days} dni nauki · seria {stats.streak} dni
      </p>
      <p>Odznaki · {badges.join(', ') || 'Brak'}</p>
      <h2>Egzaminy i sprawność</h2>
      {(['sg', 'policja'] as const).map((f) => {
        const attempts = exams.filter((q) => q.formation === f);
        const logs = state.fitnessLogs.filter((l) => l.formation === f);
        const last = attempts.at(-1);
        return (
          <section key={f}>
            <h3>{f === 'sg' ? 'Straż Graniczna' : 'Policja'}</h3>
            <p>
              Liczba egzaminów · {attempts.length}. Ostatni wynik ·{' '}
              {last ? last.score + '/' + last.total : 'brak'}.
            </p>
            <p>
              Treningi · {logs.length}. Rekord ·{' '}
              {logs.length
                ? Math.max(
                    ...logs.map(
                      (l) => (f === 'sg' ? l.sgTotal : l.polTotal) ?? 0,
                    ),
                  ) + ' pkt'
                : 'brak'}
              .
            </p>
          </section>
        );
      })}
      <p>SOP · najlepszy wynik treningowy {state.sop?.best ?? 0}/10</p>
      <h2>Formalności</h2>
      <p>
        Gotowe dokumenty ·{' '}
        {state.documents.filter((d) => d.status === 'done').length}/
        {state.documents.length}
      </p>
      <h2>Najbliższe zadania</h2>
      {pending
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 8)
        .map((e) => (
          <p key={e.id}>
            {e.date} · {e.title}
          </p>
        ))}
    </article>
  );
  return (
    <div className="pay grid gap-4 md:grid-cols-2">
      <section className="card p-4 space-y-3">
        <h3>Postępy · poziom {stats.level}</h3>
        <progress value={stats.xp % 100} max="100" />
        <p>
          {stats.xp} pkt · seria {stats.streak} dni · {stats.days} dni nauki
        </p>
        <small>
          10 pkt za dzień nauki, 5 za test, 10 za wpis treningowy. Kolejny
          poziom co 100 pkt. Punkty służą wyłącznie do śledzenia aktywności.
        </small>
        {stats.awards.map(([name, got]) => (
          <div key={name} className={got ? 'pay-status' : 'pay-row'}>
            {got ? '✓ ' : '○ '}
            {name}
          </div>
        ))}
        <button className="pay-btn" onClick={() => window.print()}>
          Drukuj raport / zapisz PDF
        </button>
        <small>
          W oknie drukowania wybierz zapis do PDF. Raport zawiera wyniki i
          najbliższe zadania bez pomiarów i notatek.
        </small>
        {createPortal(report, document.body)}
      </section>
      <div className="space-y-4 min-w-0">
        <section className="card p-4 space-y-3">
          <h3>Kolory formacji</h3>
          <div className="sections">
            {(['sg', 'pol', 'sop'] as const).map((accent, i) => (
              <button
                key={accent}
                aria-pressed={(state.profile.accent ?? 'sg') === accent}
                onClick={() =>
                  replace({ ...state, profile: { ...state.profile, accent } })
                }
              >
                {['SG · zieleń', 'Policja · błękit', 'SOP · złoto'][i]}
              </button>
            ))}
          </div>
        </section>
        <section className="card p-4 space-y-3">
          <h3>Powiadomienia z kalendarza</h3>
          <p>
            Zaimportuj plik do kalendarza telefonu i zezwól w nim na alerty.
            Trening i nauka z godziną mają alarm 30 minut przed startem,
            pozostałe terminy dzień wcześniej.
          </p>
          <button
            className="pay-btn"
            disabled={!pending.length}
            onClick={() => downloadIcsFile(pending, 'przypomnienia.ics')}
          >
            Pobierz przyszłe terminy ({pending.length})
          </button>
          <small>
            Obsługa alarmów zależy od kalendarza. Ponowny import może utworzyć
            duplikaty.
          </small>
        </section>
        <section className="card p-4 space-y-3">
          <h3>Synchronizacja przez plik</h3>
          <p>
            Na pierwszym urządzeniu pobierz postępy. Na drugim wybierz ten plik
            i połącz wyniki. Przenieś scalony plik z powrotem, aby wyrównać obie
            kopie.
          </p>
          <small>
            Łączymy testy i treningi według identyfikatora, nowsze fiszki,
            najlepszy test SOP i wyższą dzienną aktywność. Bez pomiarów ciała i
            notatek. Plik zawiera wyniki i daty, przechowuj go prywatnie.
          </small>
          <button
            className="pay-btn"
            onClick={() =>
              downloadJsonFile(
                progressFile(state),
                'postepy-' + today + '.json',
              )
            }
          >
            Pobierz postępy
          </button>
          <label>
            Połącz postępy z drugiego urządzenia
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const input = e.currentTarget,
                  file = input.files?.[0];
                if (!file) return;
                input.value = '';
                try {
                  const merged = mergeProgress(state, await file.text());
                  replace(merged);
                  setMessage(
                    'Połączono. Testy ' +
                      merged.quizAttempts.length +
                      ' · treningi ' +
                      merged.fitnessLogs.length,
                  );
                } catch {
                  setMessage(
                    'Nie udało się połączyć danych. Wybierz plik z przycisku „Pobierz postępy”.',
                  );
                }
              }}
            />
          </label>
          <p role="status">{message}</p>
        </section>
      </div>
    </div>
  );
}
