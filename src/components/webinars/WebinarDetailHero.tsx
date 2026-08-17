import Image from "next/image";
import { ArrowLeft, CalendarDays, Clock3, UserRound } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import HashScrollLink from "@/components/ui/HashScrollLink";
import WebinarCountdown from "@/components/webinars/WebinarCountdown";
import type { WebinarEvent } from "@/types/webinars";

export default function WebinarDetailHero({ data }: { data: WebinarEvent }) {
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

        <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:mt-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <HashScrollLink
              href="/resources/webinars"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 transition hover:text-[#00438E]"
            >
              <ArrowLeft className="size-4" strokeWidth={2.25} />
              Back to Webinars
            </HashScrollLink>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {data.isFree && (
                <span className="rounded-full bg-[#16A34A] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
                  Free
                </span>
              )}
              <span className="rounded-full border border-[#D7E4F4] bg-white/80 px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-primary-700 uppercase">
                {data.topic}
              </span>
            </div>

            <h1 className="mt-4 font-heading text-[28px] leading-[1.15] font-bold tracking-tight text-[#0B1B33] sm:text-4xl sm:leading-[1.12] lg:text-[40px] lg:leading-[1.1]">
              {data.headline}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-[#475569] sm:text-lg sm:leading-8">
              {data.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E4F4] bg-white/80 px-3.5 py-2 text-sm font-medium text-[#475569] shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
                <CalendarDays className="size-4 text-primary-700" strokeWidth={2} />
                {data.dateLabel}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E4F4] bg-white/80 px-3.5 py-2 text-sm font-medium text-[#475569] shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
                <Clock3 className="size-4 text-secondary-700" strokeWidth={2} />
                {data.timeLabel}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E4F4] bg-white/80 px-3.5 py-2 text-sm font-medium text-[#475569] shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
                <UserRound className="size-4 text-[#64748B]" strokeWidth={2} />
                {data.speaker.name}
              </span>
            </div>

            <div className="mt-6 max-w-xl">
              <WebinarCountdown startsAt={data.startsAt} dateLabel={data.dateLabel} />
            </div>

            <div className="mt-7">
              <HashScrollLink
                href="#register"
                className="brand-gradient inline-flex items-center rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(253,51,31,0.28)] transition hover:brightness-105 sm:text-base"
              >
                Register for Free
              </HashScrollLink>
            </div>
          </div>

          <div className="relative mx-auto w-full overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.16)]">
            <div className="relative aspect-4/5 sm:aspect-3/4">
              <Image
                src={data.image || "/webinar.jpg"}
                alt={data.title}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(180deg, transparent 50%, rgba(0,67,142,0.35) 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
