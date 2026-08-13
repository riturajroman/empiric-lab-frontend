import HashScrollLink from "@/components/ui/HashScrollLink";
import type { CorporateProgramsData } from "@/types/corporate";

export default function CorporateProgramsSection({ data }: { data: CorporateProgramsData }) {
  return (
    <section id="programs" className="scroll-mt-24 bg-[#F5F8FC] py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-primary-700 uppercase">
            {data.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[34px]">
            {data.heading}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#64748B] sm:text-[15px] sm:leading-7">
            {data.description}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
          {data.programs.map((program) => (
            <article
              key={program.id}
              className="group flex h-full flex-col rounded-2xl border border-[#E2EAF4] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-primary-700/25 hover:shadow-[0_16px_40px_rgba(29,89,171,0.1)] sm:p-6"
            >
              <div className="mb-4 h-1 w-10 rounded-full bg-linear-to-r from-[#FE6431] to-primary-700 transition group-hover:w-14" />
              <h3 className="font-heading text-lg font-bold tracking-tight text-[#0B1B33]">
                {program.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-[#64748B]">{program.description}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {program.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-full bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-semibold text-primary-700"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <HashScrollLink
            href="#drop-query"
            className="brand-gradient inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-bold text-white transition hover:brightness-105"
          >
            Request a custom program plan
          </HashScrollLink>
        </div>
      </div>
    </section>
  );
}
