"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lock,
  Pause,
  RotateCcw,
  Timer,
  X,
  XCircle,
} from "lucide-react";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";
import {
  clearQuizProgress,
  getQuizProgress,
  saveQuizProgress,
  saveQuizResult,
} from "@/lib/practice-quiz-storage";
import type { PracticeTestQuestion, PracticeTestSeries } from "@/types/practice-exams";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

type Answers = Record<string, string>;

export default function PracticeTestRunner({
  series,
  examSlug,
  examTitle,
  onClose,
}: {
  series: PracticeTestSeries;
  examSlug?: string;
  examTitle?: string;
  onClose: () => void;
}) {
  const isClient = useIsClient();
  const siteAuth = useOptionalSiteAuth();
  const userId = siteAuth?.user?.id ?? null;

  const questions = series.questions;
  const total = questions.length;
  const currentDurationMins = series.durationMins && series.durationMins > 0 ? series.durationMins : 60;
  const initialDurationSeconds = currentDurationMins * 60;

  // Check for saved in-progress progress
  const savedProgress = useMemo(() => {
    if (typeof window === "undefined") return null;
    return getQuizProgress(series.id, userId);
  }, [series.id, userId]);

  const [index, setIndex] = useState(() => {
    if (savedProgress && savedProgress.index >= 0 && savedProgress.index < total) {
      return savedProgress.index;
    }
    return 0;
  });

  const [answers, setAnswers] = useState<Answers>(() => {
    if (savedProgress?.answers && typeof savedProgress.answers === "object") {
      return savedProgress.answers;
    }
    return {};
  });

  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (savedProgress && typeof savedProgress.secondsLeft === "number" && savedProgress.secondsLeft > 0) {
      if (savedProgress.durationMins && savedProgress.durationMins !== currentDurationMins) {
        const elapsed = Math.max(0, savedProgress.durationMins * 60 - savedProgress.secondsLeft);
        return Math.max(1, initialDurationSeconds - elapsed);
      }
      return Math.min(savedProgress.secondsLeft, initialDurationSeconds);
    }
    return initialDurationSeconds;
  });

  const [isResumed] = useState(() => Boolean(savedProgress && (savedProgress.index > 0 || Object.keys(savedProgress.answers || {}).length > 0)));
  const [finished, setFinished] = useState(false);

  // Refs for saving state on unmount / close
  const stateRef = useRef({ index, answers, secondsLeft, finished });
  useEffect(() => {
    stateRef.current = { index, answers, secondsLeft, finished };
  }, [index, answers, secondsLeft, finished]);

  const handleClose = useCallback(() => {
    const current = stateRef.current;
    if (!current.finished && current.secondsLeft > 0) {
      saveQuizProgress(
        {
          seriesId: series.id,
          examSlug,
          examTitle,
          seriesTitle: series.title,
          index: current.index,
          answers: current.answers,
          secondsLeft: current.secondsLeft,
          durationMins: currentDurationMins,
          totalQuestions: total,
          updatedAt: Date.now(),
        },
        userId,
      );
    }
    onClose();
  }, [series.id, examSlug, examTitle, series.title, total, userId, currentDurationMins, onClose]);

  const handleFinish = useCallback((finalAnswers: Answers = answers) => {
    const computedScore = series.questions.reduce((acc, q) => {
      return acc + (finalAnswers[q.id] === q.correctOptionId ? 1 : 0);
    }, 0);
    const percentage = Math.round((computedScore / total) * 100);
    const allCorrect = computedScore === total;

    saveQuizResult(
      {
        seriesId: series.id,
        examSlug,
        examTitle,
        seriesTitle: series.title,
        score: computedScore,
        total,
        percentage,
        allCorrect,
        completedAt: Date.now(),
        answers: finalAnswers,
      },
      userId,
    );

    setFinished(true);
  }, [series.id, series.questions, examSlug, examTitle, series.title, total, userId, answers]);

  // Handle modal escape and body lock
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      // Auto-save progress on unmount if not finished
      const current = stateRef.current;
      if (!current.finished && current.secondsLeft > 0) {
        saveQuizProgress(
          {
            seriesId: series.id,
            examSlug,
            examTitle,
            seriesTitle: series.title,
            index: current.index,
            answers: current.answers,
            secondsLeft: current.secondsLeft,
            totalQuestions: total,
            updatedAt: Date.now(),
          },
          userId,
        );
      }
    };
  }, [series.id, examSlug, examTitle, series.title, total, userId, handleClose]);

  // Countdown timer & auto-save progress
  useEffect(() => {
    if (finished) return;

    const id = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        handleFinish(answers);
        return;
      }
      const nextSeconds = secondsLeft - 1;
      setSecondsLeft(nextSeconds);

      // Periodically sync progress every 5 seconds
      if (nextSeconds % 5 === 0) {
        saveQuizProgress(
          {
            seriesId: series.id,
            examSlug,
            examTitle,
            seriesTitle: series.title,
            index,
            answers,
            secondsLeft: nextSeconds,
            durationMins: currentDurationMins,
            totalQuestions: total,
            updatedAt: Date.now(),
          },
          userId,
        );
      }
    }, 1000);

    return () => window.clearTimeout(id);
  }, [finished, secondsLeft, index, answers, series.id, examSlug, examTitle, series.title, total, userId, currentDurationMins, handleFinish]);

  function handleSelectOption(questionId: string, optionId: string) {
    if (answers[questionId]) return;
    const nextAnswers = { ...answers, [questionId]: optionId };
    setAnswers(nextAnswers);
    saveQuizProgress(
      {
        seriesId: series.id,
        examSlug,
        examTitle,
        seriesTitle: series.title,
        index,
        answers: nextAnswers,
        secondsLeft,
        durationMins: currentDurationMins,
        totalQuestions: total,
        updatedAt: Date.now(),
      },
      userId,
    );
  }

  function handleRetake() {
    clearQuizProgress(series.id, userId);
    setAnswers({});
    setIndex(0);
    setSecondsLeft(initialDurationSeconds);
    setFinished(false);
  }

  const answeredCount = Object.keys(answers).length;
  const current = questions[index];
  const score = useMemo(() => {
    if (!finished) return 0;
    return series.questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctOptionId ? 1 : 0);
    }, 0);
  }, [finished, series.questions, answers]);

  if (!isClient) return null;

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const urgent = !finished && secondsLeft <= 60;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-stretch justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close test backdrop"
        className="absolute inset-0 bg-[#040B16]/75 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={series.title}
        className="relative z-10 flex h-dvh w-full max-w-3xl flex-col overflow-hidden bg-white shadow-[0_40px_100px_rgba(4,11,22,0.45)] sm:h-auto sm:max-h-[min(760px,92dvh)] sm:rounded-3xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8EEF5] bg-[#F8FAFC] px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block size-2 rounded-full bg-primary-700 animate-pulse" />
              <p className="truncate text-xs font-semibold tracking-wide text-primary-700 uppercase">
                Timed Practice Exam
              </p>
            </div>
            <h2 className="truncate font-heading text-sm font-bold text-[#0B1B33] sm:text-base">
              {series.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {!finished && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums shadow-sm ${
                  urgent
                    ? "bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5]"
                    : "bg-[#EEF5FF] text-primary-700 border border-[#D7E4F4]"
                }`}
                title="Remaining exam time"
              >
                <Timer className="size-4" strokeWidth={2.25} />
                {mm}:{ss}
              </div>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Save and close test"
              title="Save progress and close"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0B1B33] transition hover:bg-[#F1F5F9]"
            >
              <X className="size-4.5" strokeWidth={2.4} />
            </button>
          </div>
        </header>

        {isResumed && !finished && (
          <div className="flex items-center justify-between border-b border-primary-700/15 bg-[#EEF5FF] px-4 py-2 text-xs font-medium text-primary-700 sm:px-6">
            <span className="inline-flex items-center gap-1.5">
              <Pause className="size-3.5" />
              Resumed from your saved session (Q{index + 1} of {total})
            </span>
            <span className="text-[#64748B]">Your timer and answers were preserved</span>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6">
          {finished ? (
            <ResultsView
              series={series}
              answers={answers}
              score={score}
              onRetake={handleRetake}
              onClose={onClose}
            />
          ) : current ? (
            <QuestionView
              index={index}
              total={total}
              answeredCount={answeredCount}
              prompt={current.prompt}
              options={current.options}
              selected={answers[current.id]}
              locked={Boolean(answers[current.id])}
              onSelect={(optionId) => handleSelectOption(current.id, optionId)}
            />
          ) : null}
        </div>

        {!finished && (
          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E8EEF5] bg-white px-4 py-3 sm:px-6">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#475569] transition hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-4" strokeWidth={2.25} />
              Prev
            </button>

            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-[#64748B] sm:text-sm">
                <span className="font-bold text-[#0B1B33]">{answeredCount}</span> of {total} Answered
              </p>
            </div>

            {index < total - 1 ? (
              <button
                type="button"
                onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#F4F8FD] px-3.5 py-2 text-sm font-bold text-primary-700 transition hover:bg-[#EEF5FF]"
              >
                Next
                <ChevronRight className="size-4" strokeWidth={2.25} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleFinish()}
                className="brand-gradient inline-flex cursor-pointer items-center rounded-lg px-4 py-2 text-sm font-bold text-white shadow-[0_8px_18px_rgba(253,51,31,0.28)] transition hover:brightness-105"
              >
                Submit Test
              </button>
            )}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

function QuestionView({
  index,
  total,
  answeredCount,
  prompt,
  options,
  selected,
  locked,
  onSelect,
}: {
  index: number;
  total: number;
  answeredCount: number;
  prompt: string;
  options: { id: string; label: string }[];
  selected?: string;
  locked: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-xs font-bold text-primary-700">
          Question {index + 1} of {total}
        </span>
        {locked && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1EB] px-2.5 py-1 text-[11px] font-bold text-secondary-700">
            <Lock className="size-3" strokeWidth={2.5} />
            Answer locked
          </span>
        )}
        <span className="text-xs text-[#94A3B8]">{answeredCount} of {total} completed</span>
      </div>

      <h3 className="font-heading text-lg leading-snug font-bold text-[#0B1B33] sm:text-xl">
        {prompt}
      </h3>

      <ul className="mt-5 flex flex-col gap-3">
        {options.map((option) => {
          const isSelected = selected === option.id;
          return (
            <li key={option.id}>
              <button
                type="button"
                disabled={locked && !isSelected}
                onClick={() => onSelect(option.id)}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
                  isSelected
                    ? "border-primary-700 bg-[#EEF5FF] shadow-[0_6px_18px_rgba(29,89,171,0.12)]"
                    : locked
                      ? "cursor-not-allowed border-[#EEF2F7] bg-[#F8FAFC] opacity-55"
                      : "border-[#E8EEF5] bg-white hover:border-[#D7E4F4] hover:bg-[#F8FAFC]"
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isSelected
                      ? "bg-primary-700 text-white"
                      : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {option.id.toUpperCase()}
                </span>
                <span className="text-sm leading-relaxed font-medium text-[#0F172A] sm:text-[15px]">
                  {option.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 text-xs leading-relaxed text-[#64748B]">
        Select your best answer to lock it in. You can navigate between questions and close anytime — your timer and answers are automatically saved.
      </p>
    </div>
  );
}

function ResultsView({
  series,
  answers,
  score,
  onRetake,
  onClose,
}: {
  series: PracticeTestSeries;
  answers: Answers;
  score: number;
  onRetake: () => void;
  onClose: () => void;
}) {
  const total = series.questions.length;
  const pct = Math.round((score / total) * 100);
  const allCorrect = score === total;
  const [showExplanations, setShowExplanations] = useState(true);

  return (
    <div className="mx-auto max-w-xl text-center">
      {allCorrect ? (
        <div className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669] shadow-[0_8px_20px_rgba(5,150,105,0.18)]">
          <Award className="size-9" strokeWidth={2} />
        </div>
      ) : (
        <div className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-[#EEF5FF] text-primary-700 shadow-[0_8px_20px_rgba(29,89,171,0.14)]">
          <CheckCircle2 className="size-9" strokeWidth={2} />
        </div>
      )}

      {allCorrect ? (
        <div className="mt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3.5 py-1 text-xs font-bold tracking-wide text-[#065F46] uppercase">
            ★ Perfect Score
          </span>
          <h3 className="mt-2 font-heading text-2xl font-bold text-[#0B1B33] sm:text-3xl">
            All Questions Correct!
          </h3>
          <p className="mt-2 text-sm text-[#475569] sm:text-base">
            Outstanding! You scored <span className="font-bold text-[#059669]">{score}/{total}</span> (100%). Your mastery is saved for your profile.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <h3 className="font-heading text-2xl font-bold text-[#0B1B33] sm:text-3xl">
            Test Complete
          </h3>
          <p className="mt-2 text-sm text-[#64748B] sm:text-base">
            You scored <span className="font-bold text-primary-700">{score}/{total}</span> ({pct}%).
          </p>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between border-b border-[#E8EEF5] pb-2 text-left">
        <h4 className="font-heading text-sm font-bold text-[#0B1B33]">
          Question Review & Explanations
        </h4>
        <button
          type="button"
          onClick={() => setShowExplanations((prev) => !prev)}
          className="text-xs font-semibold text-primary-700 hover:underline"
        >
          {showExplanations ? "Hide Explanations" : "Show Explanations"}
        </button>
      </div>

      <ul className="mt-3 max-h-72 space-y-3 overflow-y-auto pr-1 text-left">
        {series.questions.map((q: PracticeTestQuestion, i: number) => {
          const picked = answers[q.id];
          const ok = picked === q.correctOptionId;
          const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
          const pickedOpt = q.options.find((o) => o.id === picked);

          return (
            <li
              key={q.id}
              className={`rounded-2xl border p-3.5 text-sm transition ${
                ok
                  ? "border-[#D1FAE5] bg-[#F0FDF4]"
                  : "border-[#FEE2E2] bg-[#FEF2F2]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {ok ? (
                  <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-[#16A34A]" strokeWidth={2.25} />
                ) : (
                  <XCircle className="mt-0.5 size-4.5 shrink-0 text-[#DC2626]" strokeWidth={2.25} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-xs font-bold tracking-wide uppercase text-[#64748B]">
                    Question {i + 1}
                  </p>
                  <p className="mt-1 font-semibold text-[#0F172A] leading-snug">
                    {q.prompt}
                  </p>

                  <div className="mt-2 space-y-1 text-xs">
                    {!ok && (
                      <p className="text-[#B91C1C]">
                        <span className="font-bold">Your answer:</span>{" "}
                        {pickedOpt ? `${pickedOpt.id.toUpperCase()}) ${pickedOpt.label}` : "Unanswered"}
                      </p>
                    )}
                    <p className="text-[#15803D]">
                      <span className="font-bold">Correct answer:</span>{" "}
                      {correctOpt ? `${correctOpt.id.toUpperCase()}) ${correctOpt.label}` : q.correctOptionId.toUpperCase()}
                    </p>
                  </div>

                  {showExplanations && q.explanation && (
                    <div className="mt-2.5 rounded-xl border border-black/5 bg-white/80 p-2.5 text-xs text-[#334155]">
                      <p className="inline-flex items-center gap-1 font-bold text-[#0F172A]">
                        <HelpCircle className="size-3.5 text-primary-700" />
                        Explanation:
                      </p>{" "}
                      {q.explanation}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetake}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D7E4F4] bg-[#F4F8FD] px-5 text-sm font-bold text-primary-700 transition hover:bg-[#EEF5FF]"
        >
          <RotateCcw className="size-4" />
          Retake Test
        </button>
        <button
          type="button"
          onClick={onClose}
          className="brand-gradient inline-flex h-11 cursor-pointer items-center justify-center rounded-xl px-7 text-sm font-bold text-white shadow-[0_8px_18px_rgba(253,51,31,0.28)]"
        >
          Finish & Return
        </button>
      </div>
    </div>
  );
}

