import { useSyncExternalStore } from "react";

export type QuizAttemptProgress = {
  seriesId: string;
  examSlug?: string;
  examTitle?: string;
  seriesTitle?: string;
  index: number;
  answers: Record<string, string>;
  secondsLeft: number;
  durationMins?: number;
  totalQuestions: number;
  updatedAt: number;
};

export type QuizCompletedResult = {
  seriesId: string;
  examSlug?: string;
  examTitle?: string;
  seriesTitle?: string;
  score: number;
  total: number;
  percentage: number;
  allCorrect: boolean;
  completedAt: number;
  answers: Record<string, string>;
};

const PROGRESS_PREFIX = "empiric_quiz_progress_";
const RESULT_PREFIX = "empiric_quiz_result_";
export const QUIZ_UPDATE_EVENT = "empiric-quiz-update";

let quizStoreVersion = 0;

export function subscribeQuizUpdates(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(QUIZ_UPDATE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(QUIZ_UPDATE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useQuizStoreVersion(): number {
  return useSyncExternalStore(
    subscribeQuizUpdates,
    () => quizStoreVersion,
    () => 0,
  );
}

function getKey(prefix: string, seriesId: string, userId?: string | null): string {
  const userSegment = userId && typeof userId === "string" && userId.trim() ? `${userId.trim()}_` : "guest_";
  return `${prefix}${userSegment}${seriesId}`;
}

function notifyUpdate(seriesId: string) {
  quizStoreVersion++;
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(QUIZ_UPDATE_EVENT, { detail: { seriesId } }));
  } catch {
    // ignore
  }
}

export function getQuizProgress(seriesId: string, userId?: string | null): QuizAttemptProgress | null {
  if (typeof window === "undefined" || !seriesId) return null;
  try {
    const key = getKey(PROGRESS_PREFIX, seriesId, userId);
    let raw = localStorage.getItem(key);
    if (!raw && userId) {
      // fallback to guest key if not yet migrated
      raw = localStorage.getItem(getKey(PROGRESS_PREFIX, seriesId, null));
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.seriesId === seriesId) {
      return parsed as QuizAttemptProgress;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveQuizProgress(progress: QuizAttemptProgress, userId?: string | null): void {
  if (typeof window === "undefined" || !progress?.seriesId) return;
  try {
    const key = getKey(PROGRESS_PREFIX, progress.seriesId, userId);
    localStorage.setItem(key, JSON.stringify({ ...progress, updatedAt: Date.now() }));
    notifyUpdate(progress.seriesId);
  } catch {
    // ignore quota errors
  }
}

export function clearQuizProgress(seriesId: string, userId?: string | null): void {
  if (typeof window === "undefined" || !seriesId) return;
  try {
    localStorage.removeItem(getKey(PROGRESS_PREFIX, seriesId, userId));
    localStorage.removeItem(getKey(PROGRESS_PREFIX, seriesId, null));
    notifyUpdate(seriesId);
  } catch {
    // ignore
  }
}

export function getQuizResult(seriesId: string, userId?: string | null): QuizCompletedResult | null {
  if (typeof window === "undefined" || !seriesId) return null;
  try {
    const key = getKey(RESULT_PREFIX, seriesId, userId);
    let raw = localStorage.getItem(key);
    if (!raw && userId) {
      raw = localStorage.getItem(getKey(RESULT_PREFIX, seriesId, null));
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.seriesId === seriesId) {
      return parsed as QuizCompletedResult;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveQuizResult(result: QuizCompletedResult, userId?: string | null): void {
  if (typeof window === "undefined" || !result?.seriesId) return;
  try {
    const key = getKey(RESULT_PREFIX, result.seriesId, userId);
    localStorage.setItem(key, JSON.stringify({ ...result, completedAt: Date.now() }));
    // When saved, clear any in-progress attempt
    clearQuizProgress(result.seriesId, userId);
    notifyUpdate(result.seriesId);
  } catch {
    // ignore quota errors
  }
}

export function clearQuizResult(seriesId: string, userId?: string | null): void {
  if (typeof window === "undefined" || !seriesId) return;
  try {
    localStorage.removeItem(getKey(RESULT_PREFIX, seriesId, userId));
    localStorage.removeItem(getKey(RESULT_PREFIX, seriesId, null));
    notifyUpdate(seriesId);
  } catch {
    // ignore
  }
}
