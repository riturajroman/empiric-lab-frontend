import { getCourseHeroData } from "@/data/courses";
import CourseGuaranteeBar from "./CourseGuaranteeBar";
import CourseHeroContent from "./CourseHeroContent";
import CoursePricingCard from "./CoursePricingCard";
import CourseTrustBar from "./CourseTrustBar";

type Props = {
  category?: string;
  courseLabel?: string;
  courseSlug?: string;
};

export default async function CourseHeroSection({
  category = "safe",
  courseLabel,
  courseSlug = "",
}: Props) {
  const data = await getCourseHeroData(category, courseLabel, courseSlug);

  return (
    <section className="bg-[#FAFBFC]">
      <div className="container flex flex-col gap-8 py-8 sm:gap-10 sm:py-10 lg:gap-12 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] lg:gap-8">
          <CourseHeroContent data={data} />
          <CoursePricingCard data={data.pricingCard} />
        </div>

        <div className="flex flex-col gap-4">
          <CourseTrustBar data={data.trustBar} />
          <CourseGuaranteeBar data={data.guaranteeBar} />
        </div>
      </div>
    </section>
  );
}
