import type { AppState } from '../types/app';

export const STORAGE_KEY = 'rekrutacja_sg_ksp_2027_state';
export const CURRENT_SCHEMA_VERSION = 1;

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function mergeOptionalV2Fields(parsed: Partial<AppState>, fallback: AppState): Partial<AppState> {
  const studyLog = isPlainObject(parsed.studyLog)
    ? (parsed.studyLog as Record<string, number>)
    : fallback.studyLog;

  const rankingProfile =
    isPlainObject(parsed.rankingProfile) &&
    isPlainObject(parsed.rankingProfile.sg) &&
    isPlainObject(parsed.rankingProfile.pol)
      ? fallback.rankingProfile
        ? {
            sg: { ...fallback.rankingProfile.sg, ...(parsed.rankingProfile.sg as AppState['rankingProfile'] extends infer R ? R extends { sg: infer S } ? Partial<S> : never : never) },
            pol: { ...fallback.rankingProfile.pol, ...(parsed.rankingProfile.pol as AppState['rankingProfile'] extends infer R ? R extends { pol: infer P } ? Partial<P> : never : never) },
          }
        : (parsed.rankingProfile as AppState['rankingProfile'])
      : fallback.rankingProfile;

  const medicalCertDate =
    typeof parsed.medicalCertDate === 'string'
      ? parsed.medicalCertDate
      : fallback.medicalCertDate;

  const aboChecked = isPlainObject(parsed.aboChecked)
    ? (parsed.aboChecked as Record<string, boolean>)
    : fallback.aboChecked;

  const examBagChecked = isPlainObject(parsed.examBagChecked)
    ? (parsed.examBagChecked as Record<string, boolean>)
    : fallback.examBagChecked;

  const interviewRatings = isPlainObject(parsed.interviewRatings)
    ? (parsed.interviewRatings as Record<string, 'confident' | 'practice'>)
    : fallback.interviewRatings;

  const studiesChecked = isPlainObject(parsed.studiesChecked)
    ? (parsed.studiesChecked as Record<string, boolean>)
    : fallback.studiesChecked;

  const salaryForm =
    isPlainObject(parsed.salaryForm) &&
    isPlainObject(parsed.salaryForm.sg) &&
    isPlainObject(parsed.salaryForm.pol)
      ? (parsed.salaryForm as AppState['salaryForm'])
      : fallback.salaryForm;

  return {
    ...(studyLog !== undefined ? { studyLog } : {}),
    ...(rankingProfile !== undefined ? { rankingProfile } : {}),
    ...(medicalCertDate !== undefined ? { medicalCertDate } : {}),
    ...(aboChecked !== undefined ? { aboChecked } : {}),
    ...(examBagChecked !== undefined ? { examBagChecked } : {}),
    ...(interviewRatings !== undefined ? { interviewRatings } : {}),
    ...(studiesChecked !== undefined ? { studiesChecked } : {}),
    ...(salaryForm !== undefined ? { salaryForm } : {}),
  };
}

export function loadState(fallback: AppState): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) return fallback;
    return {
      ...fallback,
      ...parsed,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      profile: {
        ...fallback.profile,
        ...parsed.profile,
      },
      sgInputs: {
        ...fallback.sgInputs,
        ...(parsed.sgInputs ?? {}),
      },
      polInputs: {
        ...fallback.polInputs,
        ...(parsed.polInputs ?? {}),
      },
      fitnessLogs: Array.isArray(parsed.fitnessLogs) ? parsed.fitnessLogs : fallback.fitnessLogs,
      customQuestions: Array.isArray(parsed.customQuestions)
        ? parsed.customQuestions
        : fallback.customQuestions,
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : fallback.quizAttempts,
      flashcards: parsed.flashcards && typeof parsed.flashcards === 'object' ? parsed.flashcards : {},
      documents: Array.isArray(parsed.documents) && parsed.documents.length > 0 ? parsed.documents : fallback.documents,
      milestones:
        Array.isArray(parsed.milestones) && parsed.milestones.length > 0
          ? parsed.milestones
          : fallback.milestones,
      calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : fallback.calendarEvents,
      interviewNotes:
        parsed.interviewNotes && typeof parsed.interviewNotes === 'object' ? parsed.interviewNotes : {},
      personalNotes: typeof parsed.personalNotes === 'string' ? parsed.personalNotes : '',
      ...mergeOptionalV2Fields(parsed, fallback),
    };
  } catch {
    return fallback;
  }
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedStateJson(raw: string, fallback: AppState): { ok: true; state: AppState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Nieprawidłowy format pliku JSON.' };
    }
    if (!parsed.profile || !Array.isArray(parsed.documents) || !Array.isArray(parsed.milestones)) {
      return { ok: false, error: 'Plik nie zawiera wymaganych sekcji kopii zapasowej (profile, documents, milestones).' };
    }
    const merged: AppState = {
      ...fallback,
      ...parsed,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      profile: { ...fallback.profile, ...parsed.profile },
      sgInputs: { ...fallback.sgInputs, ...(parsed.sgInputs ?? {}) },
      polInputs: { ...fallback.polInputs, ...(parsed.polInputs ?? {}) },
      ...mergeOptionalV2Fields(parsed, fallback),
    };
    return { ok: true, state: merged };
  } catch {
    return { ok: false, error: 'Nie udało się odczytać JSON — plik może być uszkodzony.' };
  }
}

export function downloadJsonFile(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
