import InterviewAdvisorSidebar from "@/components/interview-questions/InterviewAdvisorSidebar";
import InterviewQaPanel from "@/components/interview-questions/InterviewQaPanel";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import type { InterviewQuestionDetail } from "@/types/interview-questions";

export default function InterviewDetailContent({
  data,
}: {
  data: InterviewQuestionDetail;
}) {
  return (
    <section className="bg-white py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.7fr)] lg:gap-10 xl:gap-12">
          <div className="min-w-0">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
              {data.introduction.heading}
            </h2>
            {data.introduction.html ? (
              <CmsRichHtml
                html={data.introduction.html}
                className="mt-4 text-base leading-7 text-[#475569] sm:text-[17px] sm:leading-8"
              />
            ) : null}

            <div className="mt-8 sm:mt-10">
              <InterviewQaPanel
                title={data.qaTitle}
                beginner={data.beginner}
                advanced={data.advanced}
                beginnerHeading={data.qaSection.beginnerHeading}
                advancedHeading={data.qaSection.advancedHeading}
                viewMoreLabel={data.qaSection.viewMoreLabel}
              />
            </div>
          </div>

          <InterviewAdvisorSidebar
            coupon={data.coupon}
            context={{
              origin: "interview",
              resourceTitle: data.title,
              resourceId: data.id,
            }}
          />
        </div>
      </div>
    </section>
  );
}
