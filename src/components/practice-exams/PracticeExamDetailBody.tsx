"use client";

import { useState } from "react";
import {
  ChevronDown,
  CircleHelp,
  Clock3,
  Languages,
  Star,
  TrendingUp,
} from "lucide-react";
import InterviewAdvisorSidebar from "@/components/interview-questions/InterviewAdvisorSidebar";
import PracticeTestRunner from "@/components/practice-exams/PracticeTestRunner";
import type {
  PracticeExamDetail,
  PracticeTestSeries,
} from "@/types/practice-exams";

export default function PracticeExamDetailBody({
  data,
}: {
  data: PracticeExamDetail;
}) {
  const [activeSeries, setActiveSeries] = useState<PracticeTestSeries | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(data.faqs[0]?.id ?? null);

  return (
    <section className="bg-[#F8F9FB] py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.7fr)] lg:gap-10 xl:gap-12">
          <div className="min-w-0 space-y-10 sm:space-y-12">
            {/* Overview */}
            <div className="rounded-3xl border border-[#E8EEF5] bg-[#FCFBF7] p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:p-7 lg:p-8">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                {data.overview.heading}
              </h2>
              <div className="mt-5 flex flex-col gap-4">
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

            {/* Series */}
            <div>
              <h2 className="text-center font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                Practice Test Series
              </h2>
              <ul className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-5">
                {data.series.map((series) => (
                  <li key={series.id}>
                    <article className="flex flex-col gap-4 rounded-2xl border border-[#E8EEF5] bg-[#FFFCF5] p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] transition hover:shadow-[0_14px_36px_rgba(15,23,42,0.08)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B] sm:text-[13px]">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                            <Star
                              className="size-3.5 fill-[#EAB308] text-[#EAB308]"
                              strokeWidth={0}
                            />
                            {series.rating}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-primary-700">
                            <TrendingUp className="size-3.5" strokeWidth={2.25} />
                            {series.enrolled}
                          </span>
                        </div>

                        <h3 className="mt-2 font-heading text-lg leading-snug font-bold text-[#0B1B33] sm:text-xl">
                          {series.title}
                        </h3>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#64748B]">
                          <span className="inline-flex items-center gap-1.5">
                            <CircleHelp className="size-4" strokeWidth={2} />
                            {series.questionCount} Questions
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3 className="size-4" strokeWidth={2} />
                            {series.durationMins} Mins
                          </span>
                        </div>

                        <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#475569]">
                          <Languages className="size-4 text-primary-700" strokeWidth={2} />
                          {series.language}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveSeries(series)}
                        className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-secondary-700 px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(234,78,26,0.28)] transition hover:brightness-105 sm:h-12 sm:px-7"
                      >
                        Start Test
                      </button>
                    </article>
                  </li>
                ))}
              </ul>
            </div>

            {/* Exam format */}
            <div className="rounded-3xl border border-[#E8EEF5] bg-white p-5 text-center shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:p-7 lg:p-8">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                {data.format.heading}
              </h2>
              <p className="mx-auto mt-4 max-w-3xl text-base leading-7 text-[#475569] sm:text-[17px] sm:leading-8">
                {data.format.intro}
              </p>

              <h3 className="mt-8 font-heading text-xl font-bold text-[#0B1B33] sm:text-2xl">
                {data.format.breakdownHeading}
              </h3>
              <div className="mx-auto mt-3 max-w-3xl space-y-2 text-sm leading-7 text-[#64748B] sm:text-base">
                {data.format.breakdownIntro.map((line) => (
                  <p key={line.slice(0, 28)}>{line}</p>
                ))}
              </div>

              <div className="mx-auto mt-6 max-w-xl overflow-hidden rounded-2xl border border-[#E8EEF5]">
                <table className="w-full text-sm sm:text-[15px]">
                  <thead>
                    <tr className="bg-[#FFFCF5]">
                      <th className="border-b border-[#E8EEF5] px-4 py-3 text-center font-bold text-[#0B1B33]">
                        Exam Section
                      </th>
                      <th className="border-b border-[#E8EEF5] px-4 py-3 text-center font-bold text-[#0B1B33]">
                        Percentage of the Exam
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.format.rows.map((row) => (
                      <tr key={row.section} className="bg-[#FFFEFB]">
                        <td className="border-b border-[#EEF2F7] px-4 py-3 text-center font-medium text-[#334155]">
                          {row.section}
                        </td>
                        <td className="border-b border-[#EEF2F7] px-4 py-3 text-center text-[#475569]">
                          {row.percentage}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* FAQ */}
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                FAQ about this test
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {data.faqs.map((faq) => {
                  const open = openFaq === faq.id;
                  return (
                    <li
                      key={faq.id}
                      className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-[0_4px_18px_rgba(15,23,42,0.04)]"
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
                          <p className="border-t border-[#EEF2F7] px-4 pt-3 pb-4 text-sm leading-7 text-[#475569] sm:px-5 sm:text-[15px]">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <InterviewAdvisorSidebar coupon={data.coupon} />
        </div>
      </div>

      {activeSeries ? (
        <PracticeTestRunner
          key={activeSeries.id}
          series={activeSeries}
          onClose={() => setActiveSeries(null)}
        />
      ) : null}
    </section>
  );
}
