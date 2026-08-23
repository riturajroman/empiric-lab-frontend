import Image from "next/image";
import { getTestimonialsData } from "@/data/home";
import TestimonialsInteractiveMarquee from "./TestimonialsInteractiveMarquee";

export default async function TestimonialsSection() {
  const data = await getTestimonialsData();
  if (data.testimonials.length === 0) return null;

  const [headingFirst, ...headingRest] = data.heading.split(" ");
  const headingSecond = headingRest.join(" ");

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

            {/* Interactive Testimonial Cards & Modal */}
            <TestimonialsInteractiveMarquee testimonials={data.testimonials} />
          </div>
        </div>
      </div>
    </section>
  );
}
