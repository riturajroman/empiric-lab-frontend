import InterviewAdvisorSidebar from "@/components/interview-questions/InterviewAdvisorSidebar";
import InterviewQaPanel from "@/components/interview-questions/InterviewQaPanel";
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
            <div className="mt-4 flex flex-col gap-4">
              {data.introduction.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="text-base leading-7 text-[#475569] sm:text-[17px] sm:leading-8"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 sm:mt-10">
              <InterviewQaPanel
                title={data.qaTitle}
                beginner={data.beginner}
                advanced={data.advanced}
              />
            </div>
          </div>

          <InterviewAdvisorSidebar coupon={data.coupon} />
        </div>
      </div>
    </section>
  );
}
