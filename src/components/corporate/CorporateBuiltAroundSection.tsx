import type { CorporateBuiltAroundData } from "@/types/corporate";
import CorporateAdvantagePanel from "./CorporateAdvantagePanel";
import CorporateFaqAccordion from "./CorporateFaqAccordion";
import CorporateHighlightCard from "./CorporateHighlightCard";

export default function CorporateBuiltAroundSection({
  data,
}: {
  data: CorporateBuiltAroundData;
}) {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-15">
      <div className="container">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-20">
          <div className="min-w-0">
            <h2 className="font-heading text-[28px] leading-tight font-bold text-[#1C1B1B] sm:text-4xl lg:text-[40px]">
              {data.heading}{" "}
              <span className="text-[#00438E]">{data.headingAccent}</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm font-medium text-[#424752] sm:text-base">
              {data.description}
            </p>

            <div className="mt-8 sm:mt-10">
              <CorporateAdvantagePanel advantage={data.advantage} />
            </div>
          </div>

          <div className="min-w-0">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:gap-8">
              {data.highlights.map((item) => (
                <CorporateHighlightCard key={item.id} item={item} />
              ))}
            </div>

            <div className="mt-10 sm:mt-12">
              <CorporateFaqAccordion
                heading={data.faqHeading}
                headingAccent={data.faqHeadingAccent}
                faqs={data.faqs}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
