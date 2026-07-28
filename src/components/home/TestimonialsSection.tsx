import Image from "next/image";
import { getTestimonialsData } from "@/data/home";
import type { Testimonial } from "@/types/home";

/** Fixed card height so the viewport can show exactly ~2 cards */
const CARD =
  "flex h-[200px] shrink-0 flex-col justify-between rounded-[24px] bg-white p-5 shadow-[0px_4px_7.5px_rgba(124,93,250,0.08)] sm:h-[220px] sm:rounded-[28px] sm:p-6";

const GAP = "gap-5";

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className={CARD}>
      <p className="line-clamp-4 text-sm leading-relaxed text-[#484555] sm:text-[15px]">
        {testimonial.quote}
      </p>

      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-slate-200 sm:size-12">
            {testimonial.avatar ? (
              <Image
                src={testimonial.avatar}
                alt={testimonial.name}
                fill
                sizes="48px"
                className="object-cover"
              />
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-wide text-[#181445]">
              {testimonial.name}
            </p>
            <p className="text-xs font-medium text-[#797586]">{testimonial.role}</p>
          </div>
        </div>

        <a
          href={testimonial.linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${testimonial.name} on LinkedIn`}
          className="relative size-8 shrink-0 transition-opacity hover:opacity-80 sm:size-9"
        >
          <Image
            src="/images/testimonials/icon-linkedin.svg"
            alt=""
            fill
            sizes="36px"
            className="object-contain"
          />
        </a>
      </div>
    </article>
  );
}

function MarqueeColumn({
  items,
  direction,
}: {
  items: Testimonial[];
  direction: "up" | "down";
}) {
  const track = [...items, ...items];
  const animation =
    direction === "up" ? "animate-testimonial-up" : "animate-testimonial-down";

  return (
    <div className="group/col h-full overflow-hidden">
      <div
        className={`flex flex-col ${GAP} ${animation} group-hover/col:[animation-play-state:paused] motion-reduce:animate-none`}
      >
        {track.map((testimonial, index) => (
          <TestimonialCard
            key={`${testimonial.id}-${direction}-${index}`}
            testimonial={testimonial}
          />
        ))}
      </div>
    </div>
  );
}

export default async function TestimonialsSection() {
  const data = await getTestimonialsData();
  if (data.testimonials.length === 0) return null;

  const [headingFirst, ...headingRest] = data.heading.split(" ");
  const headingSecond = headingRest.join(" ");

  // Two columns — left scrolls up, right scrolls down
  const leftColumn = data.testimonials.filter((_, i) => i % 2 === 0);
  const rightColumn = data.testimonials.filter((_, i) => i % 2 === 1);

  return (
    <section className="bg-white pb-16 sm:pb-24">
      <div className="container">
        <div
          className="relative overflow-hidden rounded-[28px] px-5 py-10 shadow-[0px_4px_4px_rgba(0,0,0,0.25)] sm:rounded-[36px] sm:px-10 sm:py-14 lg:px-12 lg:py-16 xl:px-16"
          style={{
            backgroundImage:
              "linear-gradient(105deg, rgb(252, 248, 255) 8%, rgb(168, 196, 232) 42%, rgb(59, 117, 196) 92%)",
          }}
        >
          {/* Figma star — bottom-left */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/testimonials/bg.svg"
            alt=""
            width={644}
            height={778}
            aria-hidden
            className="pointer-events-none absolute bottom-[-28%] left-[-16%] z-0 h-auto w-[min(90vw,520px)] max-w-none select-none sm:bottom-[-32%] sm:left-[-12%] sm:w-120 lg:bottom-[-36%] lg:left-[-8%] lg:w-135"
          />

          <div className="relative z-1 grid grid-cols-1 items-center gap-8 md:gap-10 lg:grid-cols-[minmax(0,34%)_1fr] lg:gap-12 xl:gap-16">
            <div className="flex flex-col items-start gap-5 sm:gap-6">
              <h2 className="font-heading text-[1.75rem] leading-[1.15] font-bold text-[#181445] sm:text-4xl lg:text-[2.75rem]">
                <span className="block">{headingFirst}</span>
                {headingSecond ? <span className="block">{headingSecond}</span> : null}
              </h2>
              {data.description ? (
                <p className="max-w-md text-sm leading-relaxed text-[#484555] sm:text-base">
                  {data.description}
                </p>
              ) : null}

              {data.joinedAvatars.length > 0 || data.joinedLabel ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="flex items-center">
                    {data.joinedAvatars.map((avatar, index) => (
                      <div
                        key={`${avatar}-${index}`}
                        className="relative size-9 overflow-hidden rounded-full border-2 border-white bg-[#efebff] not-first:-ml-2.5 sm:size-10"
                        style={{ zIndex: data.joinedAvatars.length - index }}
                      >
                        <Image src={avatar} alt="" fill sizes="40px" className="object-cover" />
                      </div>
                    ))}
                  </div>
                  {data.joinedLabel ? (
                    <p className="text-xs font-semibold text-[#484555] sm:text-sm">
                      {data.joinedLabel}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/*
              ~2 cards visible per column.
              Left: autoscroll up, pause on hover (Figma stagger via pt offset).
              Right: autoscroll down, pause on hover.
            */}
            <div className="relative hidden h-115 overflow-hidden sm:block lg:h-125">
              <div className="grid h-full grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
                <div className="h-full overflow-hidden">
                  <MarqueeColumn items={leftColumn} direction="up" />
                </div>
                <MarqueeColumn items={rightColumn} direction="down" />
              </div>
            </div>

            {/* Mobile: one column, scroll up, ~2 cards visible */}
            <div className="h-105 overflow-hidden sm:hidden">
              <MarqueeColumn items={data.testimonials} direction="up" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
