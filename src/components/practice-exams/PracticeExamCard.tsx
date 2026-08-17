"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Clock, ListChecks } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import CmsIcon from "@/components/ui/CmsIcon";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";
import { getToneClasses } from "@/data/practice-exams";
import type { PracticeExamCard as PracticeExamCardType } from "@/types/practice-exams";

export default function PracticeExamCard({
  card,
}: {
  card: PracticeExamCardType;
}) {
  const tone = getToneClasses(card.tone);
  const router = useRouter();
  const siteAuth = useOptionalSiteAuth();
  const [authOpen, setAuthOpen] = useState(false);

  function goToExam() {
    router.push(card.href);
  }

  async function handleStart(e: React.MouseEvent) {
    e.preventDefault();
    const sessionUser = siteAuth?.user ?? (await siteAuth?.ensureUser());
    if (sessionUser) {
      goToExam();
      return;
    }
    setAuthOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleStart}
        className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white p-5 text-left shadow-[0_8px_28px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-0.5 hover:border-[#D7E4F4] hover:shadow-[0_16px_40px_rgba(15,23,42,0.1)] sm:p-6"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full opacity-90 blur-2xl"
          style={{ background: tone.soft }}
        />

        <div
          className="relative inline-flex size-12 items-center justify-center rounded-xl text-white shadow-[0_8px_18px_rgba(15,23,42,0.12)] sm:size-14"
          style={{ backgroundColor: tone.iconBg }}
        >
          <CmsIcon icon={card.icon} className="size-5 sm:size-6" fallback="users" />
        </div>

        <p className={`relative mt-5 text-[11px] font-bold tracking-[0.14em] uppercase ${tone.label}`}>
          {card.categoryLabel}
        </p>

        <h3 className="relative mt-2 font-heading text-[17px] leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-lg">
          {card.title}
        </h3>

        <div className="relative mt-auto flex flex-col gap-4 pt-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B] sm:text-[13px]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 shrink-0" strokeWidth={2} />
              {card.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ListChecks className="size-3.5 shrink-0" strokeWidth={2} />
              {card.questionCount} Questions
            </span>
          </div>

          <span className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D7E4F4] bg-[#F4F8FD] text-sm font-bold text-primary-700 transition duration-300 group-hover:border-primary-700/30 group-hover:bg-[#EEF5FF] group-hover:shadow-[0_6px_16px_rgba(29,89,171,0.12)] cursor-pointer">
            Start Test
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={2.5}
            />
          </span>
        </div>
      </button>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(user) => {
          siteAuth?.setUser(user);
          goToExam();
        }}
      />
    </>
  );
}
