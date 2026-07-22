import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { INTERVIEW_ICON_MAP } from "@/components/interview-questions/interviewIcons";
import { getToneClasses } from "@/data/interview-questions";
import type { InterviewQuestionDetail } from "@/types/interview-questions";

export default function InterviewDetailHero({
  data,
}: {
  data: InterviewQuestionDetail;
}) {
  const tone = getToneClasses(data.tone);
  const Icon = INTERVIEW_ICON_MAP[data.icon] ?? INTERVIEW_ICON_MAP.layers;

  return (
    <section className="relative overflow-hidden bg-[#EEF5FF]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 70% at 85% 40%, rgba(29,89,171,0.16) 0%, transparent 60%), radial-gradient(ellipse 40% 50% at 10% 80%, rgba(234,78,26,0.08) 0%, transparent 55%)",
        }}
      />

      <div className="container relative pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-14">
        <Breadcrumbs items={data.breadcrumbs} />

        <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:mt-8 lg:grid-cols-[1.3fr_0.7fr] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <Link
              href="/resources/interview-questions"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 transition hover:text-[#00438E]"
            >
              <ArrowLeft className="size-4" strokeWidth={2.25} />
              Back to Interview Questions
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span
                className="inline-flex size-12 items-center justify-center rounded-2xl text-white shadow-[0_10px_24px_rgba(15,23,42,0.14)] sm:size-14"
                style={{ backgroundColor: tone.iconBg }}
              >
                <Icon className="size-6" strokeWidth={2} />
              </span>
              <p className={`text-xs font-bold tracking-[0.14em] uppercase ${tone.label}`}>
                {data.categoryLabel}
              </p>
            </div>

            <h1 className="mt-4 font-heading text-[28px] leading-[1.15] font-bold tracking-tight text-[#0B1B33] sm:text-4xl sm:leading-[1.12] lg:text-[42px] lg:leading-[1.1]">
              {data.title}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-[#475569] sm:text-lg sm:leading-8">
              {data.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E4F4] bg-white/80 px-3.5 py-2 text-sm font-medium text-[#475569] shadow-[0_4px_14px_rgba(15,23,42,0.04)] backdrop-blur-sm">
                <Clock className="size-4 text-primary-700" strokeWidth={2} />
                {data.readTime}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E4F4] bg-white/80 px-3.5 py-2 text-sm font-medium text-[#475569] shadow-[0_4px_14px_rgba(15,23,42,0.04)] backdrop-blur-sm">
                <BookOpen className="size-4 text-primary-700" strokeWidth={2} />
                {data.questionCount} Questions
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <Image
              src={data.heroImage}
              alt={data.heroImageAlt}
              width={1080}
              height={1080}
              priority
              className="h-auto w-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
