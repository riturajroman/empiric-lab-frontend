import { getCourseHeroData } from "@/data/courses";
import CourseGuaranteeBar from "./CourseGuaranteeBar";
import CourseHeroContent from "./CourseHeroContent";
import CoursePricingCard from "./CoursePricingCard";
import CourseTrustBar from "./CourseTrustBar";

export default async function CourseHeroSection() {
  const data = await getCourseHeroData();

  return (
    <section className="bg-[#FAFBFC]">
      <div className="container flex flex-col gap-8 py-8 sm:gap-10 sm:py-10 lg:gap-12 lg:py-12">
        {/* Hero row — 55% / 45% */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:gap-8 xl:gap-10">
          <CourseHeroContent data={data} />
            <CoursePricingCard data={data.pricingCard} />
        </div>

        {/* Bottom bars stay inside the same container */}
        <div className="flex flex-col gap-4">
          <CourseTrustBar data={data.trustBar} />
          <CourseGuaranteeBar data={data.guaranteeBar} />
        </div>
      </div>
    </section>
  );
}
