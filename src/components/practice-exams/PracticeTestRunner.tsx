"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Timer,
  X,
  XCircle,
} from "lucide-react";
import type { PracticeTestSeries } from "@/types/practice-exams";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

type Answers = Record<string, string>;

/**
 * Mount with a stable `key={series.id}` so each run starts fresh
 * without resetting state inside an effect.
 */
export default function PracticeTestRunner({
  series,
  onClose,
}: {
  series: PracticeTestSeries;
  onClose: () => void;
}) {
  const isClient = useIsClient();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [secondsLeft, setSecondsLeft] = useState(() => series.durationMins * 60);
  const [finished, setFinished] = useState(false);

  const questions = series.questions;
  const total = questions.length;
  const current = questions[index];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    if (finished) return;

    const id = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        setFinished(true);
        return;
      }
      setSecondsLeft(secondsLeft - 1);
    }, 1000);

    return () => window.clearTimeout(id);
  }, [finished, secondsLeft]);

  const answeredCount = Object.keys(answers).length;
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
        className="absolute inset-0 bg-[#040B16]/72 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={series.title}
        className="relative z-10 flex h-dvh w-full max-w-3xl flex-col overflow-hidden bg-white shadow-[0_40px_100px_rgba(4,11,22,0.45)] sm:h-auto sm:max-h-[min(720px,90dvh)] sm:rounded-3xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8EEF5] bg-[#F8FAFC] px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-wide text-primary-700 uppercase">
              Live Practice Test
            </p>
            <h2 className="truncate font-heading text-sm font-bold text-[#0B1B33] sm:text-base">
              {series.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {!finished && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums ${
                  urgent
                    ? "bg-[#FEE2E2] text-[#B91C1C]"
                    : "bg-[#EEF5FF] text-primary-700"
                }`}
              >
                <Timer className="size-4" strokeWidth={2.25} />
                {mm}:{ss}
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close test"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0B1B33] transition hover:bg-[#F1F5F9]"
            >
              <X className="size-4.5" strokeWidth={2.4} />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6">
          {finished ? (
            <ResultsView
              series={series}
              answers={answers}
              score={score}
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
              onSelect={(optionId) => {
                setAnswers((prev) => {
                  if (prev[current.id]) return prev;
                  return { ...prev, [current.id]: optionId };
                });
              }}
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

            <p className="text-xs font-medium text-[#64748B] sm:text-sm">
              {answeredCount}/{total} answered
            </p>

            {index < total - 1 ? (
              <button
                type="button"
                onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#F4F8FD] px-3 py-2 text-sm font-bold text-primary-700 transition hover:bg-[#EEF5FF]"
              >
                Next
                <ChevronRight className="size-4" strokeWidth={2.25} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setFinished(true)}
                className="brand-gradient inline-flex cursor-pointer items-center rounded-lg px-4 py-2 text-sm font-bold text-white shadow-[0_8px_18px_rgba(253,51,31,0.28)]"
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
        <span className="text-xs text-[#94A3B8]">{answeredCount} saved</span>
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
        Once you select an answer it cannot be changed. Manage your time carefully.
      </p>
    </div>
  );
}

function ResultsView({
  series,
  answers,
  score,
  onClose,
}: {
  series: PracticeTestSeries;
  answers: Answers;
  score: number;
  onClose: () => void;
}) {
  const total = series.questions.length;
  const pct = Math.round((score / total) * 100);

  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-[#EEF5FF] text-primary-700">
        <CheckCircle2 className="size-8" strokeWidth={2} />
      </div>
      <h3 className="mt-4 font-heading text-2xl font-bold text-[#0B1B33]">
        Test complete
      </h3>
      <p className="mt-2 text-sm text-[#64748B]">
        You scored <span className="font-bold text-primary-700">{score}/{total}</span>{" "}
        ({pct}%).
      </p>

      <ul className="mt-6 max-h-56 space-y-2 overflow-y-auto text-left">
        {series.questions.map((q, i) => {
          const picked = answers[q.id];
          const ok = picked === q.correctOptionId;
          return (
            <li
              key={q.id}
              className="flex items-center gap-2 rounded-xl border border-[#E8EEF5] bg-[#F8FAFC] px-3 py-2.5 text-sm"
            >
              {ok ? (
                <CheckCircle2 className="size-4 shrink-0 text-[#16A34A]" strokeWidth={2.25} />
              ) : (
                <XCircle className="size-4 shrink-0 text-[#DC2626]" strokeWidth={2.25} />
              )}
              <span className="min-w-0 flex-1 font-medium text-[#0F172A]">
                Q{i + 1}
                {!picked ? (
                  <span className="ml-2 text-xs font-normal text-[#94A3B8]">Unanswered</span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onClose}
        className="brand-gradient mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-sm font-bold text-white sm:w-auto sm:px-8"
      >
        Back to series
      </button>
    </div>
  );
}
