"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Languages,
  Pause,
  RotateCcw,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import InterviewAdvisorSidebar from "@/components/interview-questions/InterviewAdvisorSidebar";
import PracticeTestRunner from "@/components/practice-exams/PracticeTestRunner";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";
import {
  getQuizProgress,
  getQuizResult,
  useQuizStoreVersion,
  type QuizAttemptProgress,
  type QuizCompletedResult,
} from "@/lib/practice-quiz-storage";
import type {
  PracticeExamDetail,
  PracticeTestSeries,
} from "@/types/practice-exams";

export default function PracticeExamDetailBody({
  data,
}: {
  data: PracticeExamDetail;
}) {
  const siteAuth = useOptionalSiteAuth();
  const userId = siteAuth?.user?.id ?? null;

  const [activeSeries, setActiveSeries] = useState<PracticeTestSeries | null>(null);
  const [pendingSeries, setPendingSeries] = useState<PracticeTestSeries | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(data.faqs[0]?.id ?? null);

  const storeVersion = useQuizStoreVersion();

  // Map of seriesId -> { progress, result } derived dynamically from external store
  const quizStateMap: Record<
    string,
    { progress: QuizAttemptProgress | null; result: QuizCompletedResult | null }
  > = useMemo(() => {
    void storeVersion;
    if (typeof window === "undefined") return {};
    const map: Record<string, { progress: QuizAttemptProgress | null; result: QuizCompletedResult | null }> = {};
    for (const s of data.series) {
      map[s.id] = {
        progress: getQuizProgress(s.id, userId),
        result: getQuizResult(s.id, userId),
      };
    }
    return map;
  }, [data.series, userId, storeVersion]);

  async function handleStartTest(series: PracticeTestSeries) {
    const sessionUser = siteAuth?.user ?? (await siteAuth?.ensureUser());
    if (sessionUser) {
      setActiveSeries(series);
      return;
    }
    setPendingSeries(series);
    setAuthOpen(true);
  }

  // Check if any series in this exam has all questions correct
  const hasPerfectScore = Object.values(quizStateMap).some((item) => item.result?.allCorrect);
  const latestCompleted = Object.values(quizStateMap).find((item) => item.result);

  return (
    <section className="bg-[#F8F9FB] py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.7fr)] lg:gap-10 xl:gap-12">
          <div className="min-w-0 space-y-10 sm:space-y-12">
            {/* Perfect Score Banner */}
            {hasPerfectScore ? (
              <div className="flex flex-col gap-3 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 shadow-[0_8px_24px_rgba(5,150,105,0.08)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#059669] text-white shadow-[0_4px_14px_rgba(5,150,105,0.25)]">
                    <Award className="size-6" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-bold text-[#065F46] sm:text-lg">
                      100% Score Achieved on Previous Attempt!
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#047857] sm:text-sm">
                      You answered all questions correctly last time. Retake anytime to keep your skills sharp or review specific answers below.
                    </p>
                  </div>
                </div>
              </div>
            ) : latestCompleted?.result ? (
              <div className="flex items-center gap-3.5 rounded-2xl border border-[#D7E4F4] bg-[#EEF5FF] p-4.5 text-primary-700 shadow-sm sm:p-5">
                <CheckCircle2 className="size-6 shrink-0 text-primary-700" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary-700">
                    Previous Attempt Score
                  </p>
                  <p className="text-sm font-semibold text-[#0B1B33]">
                    You scored <span className="font-bold text-primary-700">{latestCompleted.result.score}/{latestCompleted.result.total}</span> ({latestCompleted.result.percentage}%) on your last test attempt.
                  </p>
                </div>
              </div>
            ) : null}

            {/* Overview */}
            {data.overview.heading || data.overview.paragraphs.length > 0 ? (
              <div className="rounded-3xl border border-[#E8EEF5] bg-[#FCFBF7] p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:p-7 lg:p-8">
                {data.overview.heading ? (
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                    {data.overview.heading}
                  </h2>
                ) : null}
                <div className={`flex flex-col gap-4 ${data.overview.heading ? "mt-5" : ""}`}>
                  {data.overview.paragraphs.map((p) => (
                    <p
                      key={p.slice(0, 40)}
                      className="text-base leading-7 text-[#475569] sm:text-[17px] sm:leading-8"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Series */}
            {data.series.length > 0 ? (
              <div>
                <div className="text-center">
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                    Practice Test Series
                  </h2>
                  <p className="mt-2 text-sm text-[#64748B]">
                    Simulate real exam timing and question patterns. Your answers and timer are saved automatically.
                  </p>
                </div>

                <ul className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-5">
                  {data.series.map((series) => {
                    const st = quizStateMap[series.id];
                    const inProgress = Boolean(st?.progress && (st.progress.index > 0 || Object.keys(st.progress.answers || {}).length > 0));
                    const result = st?.result;

                    return (
                      <li key={series.id}>
                        <article className="flex flex-col gap-4 rounded-2xl border border-[#E8EEF5] bg-[#FFFCF5] p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] transition hover:shadow-[0_14px_36px_rgba(15,23,42,0.08)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B] sm:text-[13px]">
                              <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                                <Star
                                  className="size-3.5 fill-[#EAB308] text-[#EAB308]"
                                  strokeWidth={0}
                                />
                                {series.rating || "5.0"}
                              </span>
                              <span className="inline-flex items-center gap-1 font-medium text-primary-700">
                                <TrendingUp className="size-3.5" strokeWidth={2.25} />
                                {series.enrolled || "15k+ Enrolled"}
                              </span>

                              {/* In progress badge */}
                              {inProgress && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF5FF] px-2.5 py-0.5 font-semibold text-primary-700">
                                  <Pause className="size-3" />
                                  Paused at Q{(st?.progress?.index ?? 0) + 1}
                                </span>
                              )}

                              {/* Completed score badge */}
                              {result && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                                    result.allCorrect
                                      ? "bg-[#D1FAE5] text-[#065F46]"
                                      : "bg-[#F1F5F9] text-[#334155]"
                                  }`}
                                >
                                  {result.allCorrect ? (
                                    <>
                                      <Sparkles className="size-3 text-[#059669]" />
                                      Last Score: {result.score}/{result.total} (100% ★)
                                    </>
                                  ) : (
                                    <>Last Score: {result.score}/{result.total} ({result.percentage}%)</>
                                  )}
                                </span>
                              )}
                            </div>

                            <h3 className="mt-2 font-heading text-lg leading-snug font-bold text-[#0B1B33] sm:text-xl">
                              {series.title}
                            </h3>

                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#64748B]">
                              <span className="inline-flex items-center gap-1.5">
                                <CircleHelp className="size-4 text-primary-700" strokeWidth={2} />
                                {series.questionCount} Questions
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock3 className="size-4 text-primary-700" strokeWidth={2} />
                                {series.durationMins} Mins
                              </span>
                            </div>

                            {series.language ? (
                              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#475569]">
                                <Languages className="size-4 text-primary-700" strokeWidth={2} />
                                {series.language}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                            <button
                              type="button"
                              onClick={() => handleStartTest(series)}
                              className={`inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(234,78,26,0.28)] transition hover:brightness-105 sm:h-12 sm:px-7 ${
                                inProgress
                                  ? "bg-primary-700 shadow-[0_8px_20px_rgba(29,89,171,0.28)]"
                                  : "bg-secondary-700"
                              }`}
                            >
                              {inProgress ? (
                                <>
                                  <Pause className="size-4" />
                                  Resume Test
                                </>
                              ) : result ? (
                                <>
                                  <RotateCcw className="size-4" />
                                  Retake Test
                                </>
                              ) : (
                                "Start Test"
                              )}
                            </button>
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            {/* Exam format */}
            {data.format.html ? (
              <div className="rounded-3xl border border-[#E8EEF5] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:p-7 lg:p-8">
                <CmsRichHtml
                  html={data.format.html}
                  className="mx-auto max-w-3xl text-base leading-7 text-[#475569] sm:text-[17px] sm:leading-8 [&_h2]:text-center [&_h3]:text-center [&_table]:mx-auto [&_table]:max-w-xl"
                />
              </div>
            ) : null}

            {/* FAQ */}
            {data.faqs.length > 0 ? (
              <div>
                <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                  FAQ about this test
                </h2>
                <div className="mt-5 flex flex-col gap-3">
                  {data.faqs.map((faq) => {
                    const open = openFaq === faq.id;
                    return (
                      <div
                        key={faq.id}
                        className="rounded-2xl border border-[#E8EEF5] bg-white shadow-[0_4px_18px_rgba(15,23,42,0.04)]"
                      >
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() => setOpenFaq(open ? null : faq.id)}
                          className="flex w-full cursor-pointer items-center gap-3 px-4 py-4 text-left sm:px-5"
                        >
                          <span className="min-w-0 flex-1 font-heading text-[15px] font-bold text-[#0B1B33] sm:text-base">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`size-5 shrink-0 text-[#64748B] transition-transform duration-300 ${
                              open ? "rotate-180 text-primary-700" : ""
                            }`}
                            strokeWidth={2.25}
                          />
                        </button>
                        <div
                          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          }`}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <div className="border-t border-[#EEF2F7] px-4 pt-3 pb-4 sm:px-5">
                              <CmsRichHtml
                                html={faq.answer}
                                className="text-sm leading-7 text-[#475569] sm:text-[15px]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <InterviewAdvisorSidebar
            context={{
              origin: "practice-exam",
              resourceTitle: data.title,
              resourceId: data.id,
            }}
          />
        </div>
      </div>

      {activeSeries ? (
        <PracticeTestRunner
          key={activeSeries.id}
          series={activeSeries}
          examSlug={data.slug}
          examTitle={data.title}
          onClose={() => {
            setActiveSeries(null);
          }}
        />
      ) : null}

      <AuthModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setPendingSeries(null);
        }}
        onSuccess={(user) => {
          siteAuth?.setUser(user);
          if (pendingSeries) setActiveSeries(pendingSeries);
          setPendingSeries(null);
        }}
      />
    </section>
  );
}

