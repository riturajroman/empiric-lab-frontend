import Image from "next/image";
import { getTestimonialsData } from "@/data/home";

export default async function TestimonialsSection() {
  const data = await getTestimonialsData();

  return (
    <section className="bg-white pb-20 sm:pb-28">
      <div className="container">
      <div
        className="overflow-hidden rounded-3xl px-6 py-12 shadow-[0px_4px_4px_rgba(0,0,0,0.25)] sm:px-10 sm:py-16 lg:px-16"
        style={{
          backgroundImage:
            "linear-gradient(239deg, rgb(59, 117, 196) 7%, rgb(252, 248, 255) 86%)",
        }}
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h2 className="font-heading text-3xl font-bold text-[#181445] sm:text-4xl">{data.heading}</h2>
            <p className="max-w-sm text-[#484555]">{data.description}</p>

            <div className="flex items-center gap-2 pt-2">
              <div className="flex items-center">
                {data.joinedAvatars.map((avatar, index) => (
                  <div
                    key={avatar}
                    className="relative -ml-2 size-10 overflow-hidden rounded-full border-2 border-[#fcf8ff] bg-[#efebff]"
                    style={{ zIndex: data.joinedAvatars.length - index }}
                  >
                    <Image src={avatar} alt="" fill className="object-cover" />
                  </div>
                ))}
              </div>
              <p className="text-xs font-semibold text-[#484555]">{data.joinedLabel}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {data.testimonials.map((testimonial, index) => (
              <div
                key={testimonial.id}
                className={`flex flex-col justify-between gap-8 rounded-3xl bg-white p-6 shadow-[0px_4px_7.5px_rgba(124,93,250,0.08)] ${
                  index === 1 ? "sm:-mt-8" : index === 2 ? "sm:mt-8" : ""
                }`}
              >
                <p className="leading-relaxed text-[#484555]">{testimonial.quote}</p>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-full">
                      <Image src={testimonial.avatar} alt={testimonial.name} fill className="object-cover" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold tracking-wide text-[#181445]">{testimonial.name}</p>
                      <p className="text-xs font-medium text-[#797586]">{testimonial.role}</p>
                    </div>
                  </div>
                  <a
                    href={testimonial.linkedinHref}
                    aria-label={`${testimonial.name} on LinkedIn`}
                    className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#0A66C2] text-white"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.114 20.452H3.56V9h3.554v11.452z" />
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
