import Link from "next/link";
import { BookOpen, ChevronRight, Clock } from "lucide-react";
import { getToneClasses } from "@/data/interview-questions";
import type { InterviewQuestionCard } from "@/types/interview-questions";
import { INTERVIEW_ICON_MAP } from "./interviewIcons";

export default function InterviewQuestionCard({
  card,
}: {
  card: InterviewQuestionCard;
}) {
  const tone = getToneClasses(card.tone);
  const Icon = INTERVIEW_ICON_MAP[card.icon] ?? INTERVIEW_ICON_MAP.layers;

  return (
    <Link
      href={card.href}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-0.5 hover:border-[#D7E4F4] hover:shadow-[0_16px_40px_rgba(15,23,42,0.1)] sm:p-6"
    >
      {/* Soft corner wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full opacity-90 blur-2xl"
        style={{ background: tone.soft }}
      />

      <div
        className="relative inline-flex size-12 items-center justify-center rounded-xl text-white shadow-[0_8px_18px_rgba(15,23,42,0.12)] sm:size-14"
        style={{ backgroundColor: tone.iconBg }}
      >
        <Icon className="size-5 sm:size-6" strokeWidth={2} />
      </div>

      <p
        className={`relative mt-5 text-[11px] font-bold tracking-[0.14em] uppercase ${tone.label}`}
      >
        {card.categoryLabel}
      </p>

      <h3 className="relative mt-2 font-heading text-[17px] leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-lg">
        {card.title}
      </h3>

      <div className="relative mt-auto flex items-center justify-between gap-3 pt-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B] sm:text-[13px]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0" strokeWidth={2} />
            {card.readTime}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5 shrink-0" strokeWidth={2} />
            {card.questionCount} Questions
          </span>
        </div>

        <span
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full transition duration-300 ${tone.arrow}`}
          aria-hidden
        >
          <ChevronRight className="size-4.5" strokeWidth={2.5} />
        </span>
      </div>
    </Link>
  );
}
