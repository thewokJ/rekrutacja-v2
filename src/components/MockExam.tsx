import { useState } from 'react';
import { InterviewSimulator } from './InterviewSimulator';
import { DEFAULT_RANKING_PROFILE } from '../data/rankingRules';
import { scoreSgRanking, scorePolicjaRanking } from '../lib/rankingScoring';
import type { AppState, NavTab, SingleFormation } from '../types/app';
import '../views/salary.css';

export function MockExam({
  state,
  go,
  tab,
  rate,
  note,
}: {
  state: AppState;
  go: (tab: NavTab) => void;
  tab: NavTab;
  rate: (id: string, r: 'confident' | 'practice') => void;
  note: (id: string, n: string) => void;
}) {
  const [session, start] = useState<{
    key: SingleFormation;
    quiz: number;
    fit: number;
  } | null>(null);
  const [rated, setRated] = useState<string[]>([]);
  const [finished, finish] = useState(false);
  const [show, open] = useState(false);
  if (!session)
    return tab === 'knowledge' ? (
      <details className="mock-entry card pay space-y-3">
        <summary>Egzamin próbny · trzy etapy</summary>
        <p>
          Rozwiąż pełny test wybranej formacji, zapisz nowy wynik sprawności i
          oceń trzy odpowiedzi na rozmowie. Symulacja korzysta z historii
          aplikacji i trwa do wyjścia lub odświeżenia.
        </p>
        <div className="sections">
          {(['sg', 'policja'] as const).map((key) => (
            <button
              key={key}
              onClick={() => {
                start({
                  key,
                  quiz: state.quizAttempts.length,
                  fit: state.fitnessLogs.length,
                });
                setRated([]);
                finish(false);
                open(false);
              }}
            >
              {key === 'sg' ? 'Start SG' : 'Start Policja'}
            </button>
          ))}
        </div>
      </details>
    ) : null;
  const { key } = session;
  const sg = key === 'sg';
  const quiz = state.quizAttempts
    .slice(session.quiz)
    .find((a) => a.formation === key && a.mode === 'exam');
  const fit = state.fitnessLogs
    .slice(session.fit)
    .filter((a) => a.formation === key)
    .at(-1);
  const profile = state.rankingProfile ?? DEFAULT_RANKING_PROFILE;
  const rank = sg
    ? scoreSgRanking(
        { ...profile, sg: { ...profile.sg, knowledgeScore: quiz?.score ?? 0 } },
        fit?.sgRecruitmentPoints ?? 0,
      )
    : scorePolicjaRanking({
        ...profile,
        pol: { ...profile.pol, knowledgeScore: quiz?.score ?? 0 },
      });
  return (
    <section className="card p-4 pay space-y-3 mb-4">
      <h3>Egzamin próbny · {sg ? 'SG' : 'Policja'}</h3>
      <progress
        max={3}
        value={Number(!!quiz) + Number(!!fit) + Number(finished)}
      />
      {!quiz ? (
        <>
          <p>
            1/3 · Rozwiąż pełny test{' '}
            {sg ? 'SG (10 pytań)' : 'Policji (40 pytań)'} w symulatorze.
          </p>
          {tab !== 'knowledge' && (
            <button className="pay-btn" onClick={() => go('knowledge')}>
              Otwórz naukę
            </button>
          )}
        </>
      ) : !fit ? (
        <>
          <p>
            2/3 · Wybierz {sg ? 'SG' : 'Policję'} w treningu i zapisz wynik prób
            w dzienniku.
          </p>
          <button className="pay-btn" onClick={() => go('fitness')}>
            Przejdź do treningu
          </button>
        </>
      ) : !finished ? (
        <>
          <button className="pay-btn" onClick={() => open(!show)}>
            3/3 · Rozmowa · oceniono {rated.length}/3
          </button>
          {show && (
            <InterviewSimulator
              activeFormation={key}
              notes={state.interviewNotes}
              ratings={state.interviewRatings ?? {}}
              onUpdateNote={note}
              onUpdateRating={(id, r) => {
                rate(id, r);
                setRated((prev) => [...new Set([...prev, id])]);
              }}
            />
          )}
          {rated.length >= 3 && (
            <button className="pay-btn" onClick={() => finish(true)}>
              Pokaż podsumowanie
            </button>
          )}
        </>
      ) : (
        <>
          <p>
            Wiedza {quiz.score}/{quiz.total}{' '}
            {quiz.passed === false && '· poniżej progu SG'}
          </p>
          <p>
            Sprawność {sg ? fit.sgTotal : fit.polTotal}/{sg ? 30 : 60} ·{' '}
            {(sg ? fit.sgRecruitmentPoints : fit.polPassed)
              ? 'zaliczona'
              : 'niezaliczona'}
          </p>
          <p>
            Rozmowa ·{' '}
            {
              rated.filter((id) => state.interviewRatings?.[id] === 'confident')
                .length
            }{' '}
            pewnych odpowiedzi z {rated.length}.
          </p>
          <div className="pay-status">
            Szacunkowy ranking · {rank.total} pkt
          </div>
          <small>
            Wynik korzysta z profilu kwalifikacji w Poradach.{' '}
            {sg
              ? 'Punkty za rozmowę pochodzą z oszacowania w profilu.'
              : 'Wynik sprawności pokazujemy oddzielnie.'}{' '}
            Samoocena odpowiedzi nie daje punktów.
          </small>
        </>
      )}
      <button className="pay-btn" onClick={() => start(null)}>
        {finished ? 'Zamknij wynik' : 'Przerwij symulację'}
      </button>
    </section>
  );
}
