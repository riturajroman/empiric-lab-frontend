import type { CorporateProcessData } from "@/types/corporate";

export default function CorporateProcessSection({ data }: { data: CorporateProcessData }) {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#AE3100] uppercase">
            {data.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[34px]">
            {data.heading}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#64748B] sm:text-[15px] sm:leading-7">
            {data.description}
          </p>
        </div>

        <ol className="relative mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {data.steps.map((step, index) => (
            <li
              key={step.id}
              className="relative rounded-2xl border border-[#E8EEF5] bg-[#F8FAFC] p-5 sm:p-6"
            >
              <span className="font-heading text-3xl font-bold tracking-tight text-primary-700/20">
                {step.number}
              </span>
              <h3 className="mt-2 font-heading text-lg font-bold text-[#0B1B33]">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#64748B]">{step.description}</p>
              {index < data.steps.length - 1 ? (
                <span
                  className="pointer-events-none absolute top-1/2 -right-3 hidden h-px w-6 bg-[#CBD5E1] lg:block"
                  aria-hidden
                />
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
