import { MockExam } from './components/MockExam';
import { SopView } from './views/SopView';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Layout } from './components/Layout';
import { createDefaultState } from './data/defaultPlans';
import { SG_TRIAL_META } from './data/fitnessNorms';
import { scoreSgFitness } from './lib/fitnessScoring';
import {
  generateWeeklyPlanEvents,
  rescheduleOverdueMilestones,
  shiftUnfinishedPlanAToPlanB,
  syncMilestonesToEvents,
  todayIsoDate,
} from './lib/scheduleGenerator';
import {
  recordStudyActivity,
  updateFlashcardSrs,
} from './lib/spacedRepetition';
import { loadState, saveState } from './lib/storage';
import type {
  AppState,
  CalendarEvent,
  DocumentItem,
  FitnessLogEntry,
  MilestoneItem,
  NavTab,
  PolicjaTrialInputs,
  QuizAttempt,
  QuizQuestion,
  RankingProfile,
  SgTrialId,
  SgTrialInputs,
} from './types/app';
import { DashboardView } from './views/DashboardView';
import {
  buildStudyCalendarEvents,
  type StudyProgram,
} from './data/studiesData';
import { DEFAULT_SALARY_FORM, type SalaryFormState } from './data/salaryTables';

const KnowledgeView = lazy(async () => ({
  default: (await import('./views/KnowledgeView')).KnowledgeView,
}));
const FitnessView = lazy(async () => ({
  default: (await import('./views/FitnessView')).FitnessView,
}));
const GuidesAndDocsView = lazy(async () => ({
  default: (await import('./views/GuidesAndDocsView')).GuidesAndDocsView,
}));
const CalendarView = lazy(async () => ({
  default: (await import('./views/CalendarView')).CalendarView,
}));
const TimelineView = lazy(async () => ({
  default: (await import('./views/TimelineView')).TimelineView,
}));
const SettingsView = lazy(async () => ({
  default: (await import('./views/SettingsView')).SettingsView,
}));
const SalaryView = lazy(async () => ({
  default: (await import('./views/SalaryView')).SalaryView,
}));
const StudiesView = lazy(async () => ({
  default: (await import('./views/StudiesView')).StudiesView,
}));
const Municipal = lazy(() => import('./municipal/Municipal'));
export function App() {
  const [municipal, setMunicipal] = useState(
    () => location.hash === '#/straz-piekiel',
  );
  useEffect(() => {
    const route = () => setMunicipal(location.hash === '#/straz-piekiel');
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [training, setTraining] = useState(false);
  useEffect(() => {
    if (activeTab !== 'knowledge') setQuickSessionToken(0);
    if (activeTab !== 'fitness') setTraining(false);
  }, [activeTab]);
  const [quickSessionToken, setQuickSessionToken] = useState(0);
  const [state, setState] = useState<AppState>(() =>
    loadState(createDefaultState()),
  );
  const [previousMilestones, setPreviousMilestones] = useState<
    MilestoneItem[] | null
  >(null);
  const [rescheduleNotice, setRescheduleNotice] = useState<{
    changedCount: number;
    suggestPlanB: boolean;
  } | null>(null);
  const didAutoRescheduleRef = useRef(false);

  // Automatically reschedule overdue unfinished non-recruitment milestones on open
  useEffect(() => {
    if (municipal || didAutoRescheduleRef.current) return;
    didAutoRescheduleRef.current = true;
    const result = rescheduleOverdueMilestones(state.milestones);
    if (result.changedCount === 0) return;
    setPreviousMilestones(state.milestones);
    setRescheduleNotice({
      changedCount: result.changedCount,
      suggestPlanB: result.suggestPlanB,
    });
    setState((prev) => ({
      ...prev,
      milestones: result.milestones,
      calendarEvents: syncMilestonesToEvents(
        result.milestones,
        prev.calendarEvents,
      ),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [municipal]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent=state.profile.accent??'sg';
    if (state.profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.profile.theme,state.profile.accent]);

  const updateProfile = (patch: Partial<AppState['profile']>) =>
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  const toggleMilestone = (id: string) =>
    setState((prev) => {
      const milestones = prev.milestones.map((m) =>
        m.id === id ? { ...m, done: !m.done } : m,
      );
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const addMilestone = (m: MilestoneItem) =>
    setState((prev) => {
      const milestones = [...prev.milestones, m];
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const deleteMilestone = (id: string) =>
    setState((prev) => {
      const milestones = prev.milestones.filter((m) => m.id !== id);
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const updateMilestoneDate = (id: string, date: string) =>
    setState((prev) => {
      const milestones = prev.milestones.map((m) =>
        m.id === id ? { ...m, date } : m,
      );
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const shiftToPlanB = () =>
    setState((prev) => {
      const milestones = shiftUnfinishedPlanAToPlanB(
        prev.milestones,
        '2027-03-08',
        '2027-06-28',
      );
      return {
        ...prev,
        profile: { ...prev.profile, targetPlan: '2027-06-28' },
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const handleUndoReschedule = () => {
    if (!previousMilestones) return;
    const restored = previousMilestones;
    setPreviousMilestones(null);
    setRescheduleNotice(null);
    setState((prev) => ({
      ...prev,
      milestones: restored,
      calendarEvents: syncMilestonesToEvents(restored, prev.calendarEvents),
    }));
  };

  const addEvent = (ev: CalendarEvent) =>
    setState((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, ev],
    }));

  const toggleEvent = (id: string) =>
    setState((prev) => {
      const target = prev.calendarEvents.find((e) => e.id === id);
      if (target?.milestoneId) {
        const milestones = prev.milestones.map((m) =>
          m.id === target.milestoneId ? { ...m, done: !m.done } : m,
        );
        return {
          ...prev,
          milestones,
          calendarEvents: syncMilestonesToEvents(
            milestones,
            prev.calendarEvents,
          ),
        };
      }
      return {
        ...prev,
        calendarEvents: prev.calendarEvents.map((e) =>
          e.id === id ? { ...e, done: !e.done } : e,
        ),
      };
    });

  const deleteEvent = (id: string) =>
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
    }));

  const addQuizAttempt = (attempt: QuizAttempt) =>
    setState((prev) => ({
      ...prev,
      quizAttempts: [...prev.quizAttempts, attempt],
      studyLog: recordStudyActivity(
        prev.studyLog,
        attempt.total,
        todayIsoDate(),
      ),
    }));

  const updateFlashcard = (questionId: string, known: boolean, countedInQuiz=false) =>
    setState((prev) => {
      const today = todayIsoDate();
      const updated = updateFlashcardSrs(
        prev.flashcards[questionId],
        known,
        today,
      );
      return {
        ...prev,
        flashcards: {
          ...prev.flashcards,
          [questionId]: updated,
        },
        studyLog: countedInQuiz ? prev.studyLog : recordStudyActivity(prev.studyLog, 1, today),
      };
    });

  const startQuickSession = () => {
    setQuickSessionToken((t) => t + 1);
    setActiveTab('knowledge');
  };

  const addCustomQuestion = (q: QuizQuestion) =>
    setState((prev) => ({
      ...prev,
      customQuestions: [...prev.customQuestions, q],
    }));

  const deleteCustomQuestion = (id: string) =>
    setState((prev) => ({
      ...prev,
      customQuestions: prev.customQuestions.filter((q) => q.id !== id),
    }));

  const importQuestions = (qs: QuizQuestion[]) =>
    setState((prev) => ({
      ...prev,
      customQuestions: [...prev.customQuestions, ...qs],
    }));

  const updateSgInputs = (sgInputs: SgTrialInputs) =>
    setState((prev) => ({ ...prev, sgInputs }));
  const updatePolInputs = (polInputs: PolicjaTrialInputs) =>
    setState((prev) => ({ ...prev, polInputs }));

  const addFitnessLog = (entry: FitnessLogEntry) =>
    setState((prev) => ({
      ...prev,
      fitnessLogs: [...prev.fitnessLogs, entry],
    }));

  const deleteFitnessLog = (id: string) =>
    setState((prev) => ({
      ...prev,
      fitnessLogs: prev.fitnessLogs.filter((l) => l.id !== id),
    }));

  const updateDocument = (id: string, patch: Partial<DocumentItem>) =>
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === id ? { ...d, ...patch } : d,
      ),
    }));

  const addDocument = (doc: DocumentItem) =>
    setState((prev) => ({ ...prev, documents: [...prev.documents, doc] }));

  const deleteDocument = (id: string) =>
    setState((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== id),
    }));

  const updateInterviewNote = (id: string, note: string) =>
    setState((prev) => ({
      ...prev,
      interviewNotes: { ...prev.interviewNotes, [id]: note },
    }));

  const updateInterviewRating = (
    id: string,
    rating: 'confident' | 'practice',
  ) =>
    setState((prev) => ({
      ...prev,
      interviewRatings: { ...(prev.interviewRatings ?? {}), [id]: rating },
    }));

  const toggleStudyItem = (id: string) =>
    setState((prev) => {
      const current = prev.studiesChecked ?? {};
      return {
        ...prev,
        studiesChecked: { ...current, [id]: !current[id] },
      };
    });

  const updateSalaryForm = (salaryForm: SalaryFormState) =>
    setState((prev) => ({ ...prev, salaryForm }));

  const addStudyProgramToCalendar = (program: StudyProgram): number => {
    const res = buildStudyCalendarEvents(program, state.calendarEvents);
    if (res.addedCount > 0) {
      setState((prev) => ({
        ...prev,
        calendarEvents: buildStudyCalendarEvents(program, prev.calendarEvents)
          .events,
      }));
    }
    return res.addedCount;
  };

  const updateRankingProfile = (rankingProfile: RankingProfile) =>
    setState((prev) => ({ ...prev, rankingProfile }));

  const updateMedicalCertDate = (medicalCertDate: string) =>
    setState((prev) => ({
      ...prev,
      medicalCertDate: medicalCertDate || undefined,
    }));

  const toggleAboItem = (id: string) =>
    setState((prev) => ({
      ...prev,
      aboChecked: {
        ...(prev.aboChecked ?? {}),
        [id]: !(prev.aboChecked?.[id] ?? false),
      },
    }));

  const toggleExamBagItem = (id: string) =>
    setState((prev) => ({
      ...prev,
      examBagChecked: {
        ...(prev.examBagChecked ?? {}),
        [id]: !(prev.examBagChecked?.[id] ?? false),
      },
    }));

  const generateWeeklyPlan = (weekStartMondayIso: string): number => {
    const sgScore = scoreSgFitness(
      state.sgInputs,
      state.profile.gender,
      state.profile.ageGroup,
    );
    const trialIds = Object.keys(sgScore.trials) as SgTrialId[];
    let weakestLabel: string | undefined;
    let lowestGrade = Infinity;
    for (const tid of trialIds) {
      const g = sgScore.trials[tid].grade;
      if (g < lowestGrade) {
        lowestGrade = g;
        weakestLabel = SG_TRIAL_META[tid].shortName;
      }
    }
    const nextEvents = generateWeeklyPlanEvents(
      weekStartMondayIso,
      lowestGrade < 5 ? weakestLabel : undefined,
      state.calendarEvents,
    );
    const added = nextEvents.length - state.calendarEvents.length;
    if (added > 0) {
      setState((prev) => ({
        ...prev,
        calendarEvents: generateWeeklyPlanEvents(
          weekStartMondayIso,
          lowestGrade < 5 ? weakestLabel : undefined,
          prev.calendarEvents,
        ),
      }));
    }
    return Math.max(0, added);
  };

  if (municipal)
    return (
      <Suspense fallback={<p role="status">Ładowanie…</p>}>
        <Municipal
          theme={state.profile.theme}
          toggle={() =>
            updateProfile({
              theme: state.profile.theme === 'light' ? 'dark' : 'light',
            })
          }
        />
      </Suspense>
    );
  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      formation={state.profile.activeFormation}
      onFormationChange={(activeFormation) =>
        updateProfile({ activeFormation })
      }
      targetPlan={state.profile.targetPlan}
      onTargetPlanChange={(targetPlan) => updateProfile({ targetPlan })}
      theme={state.profile.theme}
      onToggleTheme={() =>
        updateProfile({
          theme: state.profile.theme === 'light' ? 'dark' : 'light',
        })
      }
    >
      <Suspense fallback={<p role="status">Ładowanie…</p>}>
        <MockExam state={state} go={setActiveTab} tab={activeTab} rate={updateInterviewRating} note={updateInterviewNote}/>
        {activeTab === 'dashboard' && (
          <DashboardView
            onToggleEvent={toggleEvent}
            onTrain={() => {
              setTraining(true);
              setActiveTab('fitness');
            }}
            state={state}
            onNavigate={setActiveTab}
            onToggleMilestone={toggleMilestone}
            onSwitchPlan={(targetPlan) => updateProfile({ targetPlan })}
            rescheduleNotice={rescheduleNotice}
            onUndoReschedule={handleUndoReschedule}
            onShiftToPlanB={shiftToPlanB}
            onStartQuickSession={startQuickSession}
          />
        )}
        {activeTab === 'knowledge' && (
          <KnowledgeView
            state={state}
            onAddAttempt={addQuizAttempt}
            onUpdateFlashcard={updateFlashcard}
            onAddCustomQuestion={addCustomQuestion}
            onDeleteCustomQuestion={deleteCustomQuestion}
            onImportQuestions={importQuestions}
            quickSessionToken={quickSessionToken}
          />
        )}
        {activeTab === 'fitness' && (
          <FitnessView
            initialTab={training ? 'plan' : 'calc'}
            state={state}
            onUpdateSgInputs={updateSgInputs}
            onUpdatePolInputs={updatePolInputs}
            onUpdateProfile={updateProfile}
            onAddLog={addFitnessLog}
            onMeasurements={measurements=>setState(prev=>({...prev,measurements}))}
            onDeleteLog={deleteFitnessLog}
          />
        )}
        {activeTab === 'guides' && (
          <GuidesAndDocsView
            state={state}
            onUpdateDocument={updateDocument}
            onAddDocument={addDocument}
            onDeleteDocument={deleteDocument}
            onUpdateInterviewNote={updateInterviewNote}
            onUpdateInterviewRating={updateInterviewRating}
            onUpdateRankingProfile={updateRankingProfile}
            onUpdateMedicalCertDate={updateMedicalCertDate}
            onToggleAboItem={toggleAboItem}
            onToggleExamBagItem={toggleExamBagItem}
          />
        )}
        {activeTab === 'studies' && (
          <StudiesView
            studiesChecked={state.studiesChecked ?? {}}
            onToggleStudyItem={toggleStudyItem}
            onAddProgramToCalendar={addStudyProgramToCalendar}
          />
        )}
        {activeTab === 'sop' && <SopView data={state.sop ?? {}} save={sop=>setState(prev=>({...prev,sop}))}/>}
        {activeTab === 'salary' && (
          <SalaryView
            form={state.salaryForm ?? DEFAULT_SALARY_FORM}
            onChange={updateSalaryForm}
          />
        )}
        {activeTab === 'timeline' && (
          <TimelineView
            state={state}
            onToggleMilestone={toggleMilestone}
            onAddMilestone={addMilestone}
            onDeleteMilestone={deleteMilestone}
            onUpdateMilestoneDate={updateMilestoneDate}
            onShiftToPlanB={shiftToPlanB}
            rescheduleNotice={rescheduleNotice}
            onUndoReschedule={handleUndoReschedule}
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarView
            state={state}
            onAddEvent={addEvent}
            onToggleEvent={toggleEvent}
            onDeleteEvent={deleteEvent}
            onGenerateWeeklyPlan={generateWeeklyPlan}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            onUpdateProfile={updateProfile}
            onReplaceState={setState}
            onUpdatePersonalNotes={(personalNotes) =>
              setState((prev) => ({ ...prev, personalNotes }))
            }
          />
        )}
      </Suspense>
    </Layout>
  );
}
