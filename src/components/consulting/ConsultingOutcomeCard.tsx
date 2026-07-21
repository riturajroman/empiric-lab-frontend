import Image from "next/image";
import type { ConsultingOutcomeCard as ConsultingOutcomeCardData } from "@/types/consulting";

export default function ConsultingOutcomeCard({ card }: { card: ConsultingOutcomeCardData }) {
  const base =
    "flex h-full flex-col rounded-4xl border border-[rgba(0,63,225,0.1)] bg-white p-8 backdrop-blur-[6px]";

  if (card.variant === "productivity") {
    return (
      <article className={`${base} lg:col-span-8`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-4">
              <span className="relative h-5 w-4 shrink-0 overflow-hidden">
                <Image src={card.icon} alt="" fill className="object-contain" />
              </span>
              <h3 className="text-2xl leading-[31.2px] font-semibold tracking-tight text-[#191B24]">
                {card.title}
              </h3>
            </div>
            <p className="mt-4 text-base leading-6 text-[#434656] sm:text-lg sm:leading-6">
              {card.description}
            </p>
          </div>

          <div className="flex flex-col items-center self-center sm:self-start">
            <div className="relative flex size-24 items-center justify-center">
              <Image
                src="/images/consulting/outcomes/ring-track.svg"
                alt=""
                width={96}
                height={96}
                className="absolute inset-0 size-full object-contain"
              />
              <Image
                src="/images/consulting/outcomes/ring-progress.svg"
                alt=""
                width={96}
                height={96}
                className="absolute inset-0 size-full object-contain"
              />
              <span className="relative text-base font-semibold text-[#003FE1]">{card.metric}</span>
            </div>
            {card.metricLabel ? (
              <p className="mt-2 text-xs font-medium tracking-wide text-[#434656]">
                {card.metricLabel}
              </p>
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  if (card.variant === "modernization") {
    return (
      <article className={`${base} justify-between lg:col-span-4`}>
        <div>
          <div className="flex items-center gap-2">
            <span className="relative size-4.75 shrink-0 overflow-hidden">
              <Image src={card.icon} alt="" fill className="object-contain" />
            </span>
            <h3 className="text-2xl leading-[31.2px] font-semibold tracking-tight text-[#191B24]">
              {card.title}
            </h3>
          </div>
          <p className="mt-4 text-base leading-6 text-[#434656]">{card.description}</p>
        </div>
        <div className="mt-8 flex h-12 items-end justify-center gap-1">
          <span className="h-4 flex-1 rounded-full bg-[rgba(0,63,225,0.2)]" />
          <span className="h-8 flex-1 rounded-full bg-[rgba(0,63,225,0.4)]" />
          <span className="h-6 flex-1 rounded-full bg-[rgba(0,63,225,0.6)]" />
          <span className="h-12 flex-1 rounded-full bg-[#003FE1]" />
        </div>
      </article>
    );
  }

  if (card.variant === "resilience") {
    return (
      <article className={`${base} gap-4 lg:col-span-6`}>
        <div className="flex items-center gap-2">
          <span className="relative h-5.75 w-6 shrink-0 overflow-hidden">
            <Image src={card.icon} alt="" fill className="object-contain" />
          </span>
          <h3 className="text-2xl leading-[31.2px] font-semibold tracking-tight text-[#191B24]">
            {card.title}
          </h3>
        </div>
        <p className="text-base leading-6 text-[#434656]">{card.description}</p>
        {card.tags ? (
          <div className="flex flex-wrap gap-4 pt-2">
            {card.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[rgba(0,63,225,0.1)] px-4 py-1 text-base text-[#003FE1]"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </article>
    );
  }

  return (
    <article className={`${base} gap-2 lg:col-span-6`}>
      <div className="flex items-center gap-2">
        <span className="relative size-5 shrink-0 overflow-hidden">
          <Image src={card.icon} alt="" fill className="object-contain" />
        </span>
        <h3 className="text-2xl leading-[31.2px] font-semibold tracking-tight text-[#191B24]">
          {card.title}
        </h3>
      </div>
      <p className="pt-2 pb-4 text-base leading-6 text-[#434656]">{card.description}</p>
      <div className="h-2 overflow-hidden rounded-full bg-[#EDEDFA]">
        <div
          className="h-full rounded-full bg-[#003FE1]"
          style={{ width: `${card.progressPercent ?? 75}%` }}
        />
      </div>
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium tracking-wide text-[#434656]">
          {card.progressLabel}
        </span>
        <span className="text-xs font-semibold tracking-wide text-[#003FE1]">
          {card.progressValue}
        </span>
      </div>
    </article>
  );
}
