"use client";

import { useState, type ReactNode } from "react";
import { BriefcaseBusiness, CheckCircle2, ChevronDown } from "lucide-react";
import CmsIcon from "@/components/ui/CmsIcon";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import WebinarRegistrationForm from "@/components/webinars/WebinarRegistrationForm";
import type { WebinarDetailSectionKey, WebinarEvent } from "@/types/webinars";
import { DEFAULT_WEBINAR_SECTION_ORDER } from "@/types/webinars";

const WHY_TONES = [
  { color: "#B45309", soft: "rgba(180,83,9,0.1)" },
  { color: "#EA4E1A", soft: "rgba(234,78,26,0.1)" },
  { color: "#00438E", soft: "rgba(0,67,142,0.1)" },
  { color: "#1D59AB", soft: "rgba(29,89,171,0.1)" },
] as const;

function AgendaSection({ data }: { data: WebinarEvent }) {
  if (!data.agenda.length) return null;
  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:p-7">
      <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase">Session Flow</p>
      <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-[28px]">Agenda</h2>
      <p className="mt-2 text-sm text-[#64748B]">
        {data.durationLabel} live session · {data.dateLabel}
      </p>
      <ol className="mt-6 space-y-4">
        {data.agenda.map((row, index) => (
          <li key={`${row.time}-${row.title}-${index}`} className="flex gap-3.5">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-sm font-bold text-primary-700">
              {index + 1}
            </span>
            <div className="min-w-0 border-b border-[#EEF2F7] pb-4 last:border-0 last:pb-0">
              <p className="text-xs font-semibold tracking-wide text-[#94A3B8] uppercase">{row.time}</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#0F172A]">{row.title}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function DetailsSection({ data }: { data: WebinarEvent }) {
  const hasBody =
    !!(data.bodyHeading || data.headline || data.bodyHtml?.trim()) ||
    !!(data.facilitator.name || data.facilitator.bio) ||
    data.whoShouldAttend.items.length > 0 ||
    data.whatYouGet.length > 0 ||
    !!data.whoShouldAttend.intro;
  if (!hasBody) return null;

  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:p-7">
      {(data.bodyHeading || data.headline) && (
        <h2 className="font-heading text-[22px] leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-[26px]">
          {data.bodyHeading || data.headline}
        </h2>
      )}

      {data.bodyHtml?.trim() ? (
        <CmsRichHtml html={data.bodyHtml} className="mt-5 text-[15px] leading-7 text-[#475569]" />
      ) : null}

      {(data.facilitator.name || data.facilitator.bio) && (
        <div className="mt-8">
          <h3 className="font-heading text-lg font-bold text-[#0B1B33] sm:text-xl">About the Facilitator</h3>
          {data.facilitator.name ? (
            <p className="mt-3 text-[15px] leading-7 text-[#0F172A]">
              <span className="font-bold">
                {data.facilitator.name}
                {data.facilitator.credentials ? `, ${data.facilitator.credentials}` : ""}
              </span>
            </p>
          ) : null}
          <CmsRichHtml html={data.facilitator.bio} className="mt-2 text-[15px] leading-7 text-[#475569]" />
        </div>
      )}

      {(data.whoShouldAttend.intro || data.whoShouldAttend.items.length > 0) && (
        <div className="mt-8">
          <h3 className="font-heading text-lg font-bold text-[#0B1B33] sm:text-xl">Who Should Attend?</h3>
          {data.whoShouldAttend.intro ? (
            <p className="mt-3 text-[15px] leading-7 text-[#475569]">{data.whoShouldAttend.intro}</p>
          ) : null}
          <ul className="mt-4 space-y-2.5">
            {data.whoShouldAttend.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-[#0F172A]">
                <BriefcaseBusiness className="mt-0.5 size-4 shrink-0 text-secondary-700" strokeWidth={2.1} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.whatYouGet.length > 0 && (
        <div className="mt-8">
          <h3 className="font-heading text-lg font-bold text-[#0B1B33] sm:text-xl">What Will You Get?</h3>
          <ul className="mt-4 space-y-2.5">
            {data.whatYouGet.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-[#0F172A]">
                <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-primary-700" strokeWidth={2.1} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function WhyJoinSection({ data }: { data: WebinarEvent }) {
  if (!data.whyJoin.length) return null;
  return (
    <div>
      <h2 className="text-center font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-[28px]">
        Why Join This Webinar
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {data.whyJoin.map((item, index) => {
          const tone = WHY_TONES[index % WHY_TONES.length];
          return (
            <div
              key={item.id}
              className="flex flex-col items-center rounded-2xl border border-[#E8EEF5] bg-white px-3 py-6 text-center shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
            >
              <span
                className="inline-flex size-14 items-center justify-center rounded-2xl"
                style={{ background: tone.soft, color: tone.color }}
              >
                <CmsIcon icon={item.icon} className="size-7" fallback="users" />
              </span>
              <p className="mt-4 text-sm font-bold leading-snug sm:text-[15px]" style={{ color: tone.color }}>
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OutlineSection({ data }: { data: WebinarEvent }) {
  const [openOutline, setOpenOutline] = useState<string | null>(data.programOutline[0]?.id ?? null);
  if (!data.programOutline.length) return null;

  return (
    <div>
      <h2 className="text-center font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-[28px]">
        Program Outline
      </h2>
      <div className="mt-7 flex flex-col gap-3">
        {data.programOutline.map((item) => {
          const open = openOutline === item.id;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-[#E8EEF5] bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenOutline(open ? null : item.id)}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-4 text-left sm:px-5"
              >
                <span className="min-w-0 flex-1 font-heading text-[15px] font-bold text-[#0B1B33] sm:text-base">
                  {item.title}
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
                    <CmsRichHtml html={item.content} className="text-sm leading-7 text-[#475569] sm:text-[15px]" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SECTION_RENDERERS: Record<WebinarDetailSectionKey, (data: WebinarEvent) => ReactNode> = {
  agenda: (data) => <AgendaSection data={data} />,
  whyJoin: (data) => <WhyJoinSection data={data} />,
  details: (data) => <DetailsSection data={data} />,
  outline: (data) => <OutlineSection data={data} />,
};

export default function WebinarDetailBody({ data }: { data: WebinarEvent }) {
  const order =
    data.sectionOrder?.length > 0
      ? data.sectionOrder
      : DEFAULT_WEBINAR_SECTION_ORDER;

  return (
    <section className="bg-[#F8F9FB] py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.72fr)] lg:items-start lg:gap-10 xl:gap-12">
          <div className="min-w-0 space-y-10 sm:space-y-12">
            {order.map((key) => {
              const renderSection = SECTION_RENDERERS[key];
              return renderSection ? <div key={key}>{renderSection(data)}</div> : null;
            })}
          </div>

          <WebinarRegistrationForm webinarId={data.id} webinarTitle={data.title} />
        </div>
      </div>
    </section>
  );
}
