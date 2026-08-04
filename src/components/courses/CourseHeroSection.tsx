import { getCourseHeroData } from "@/data/courses";
import CourseHeroContent from "./CourseHeroContent";
import CoursePricingCard from "./CoursePricingCard";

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
      <div className="container py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,63fr)_minmax(0,37fr)] lg:gap-8">
          <CourseHeroContent data={data} />
          <CoursePricingCard data={data.pricingCard} />
        </div>
      </div>
    </section>
  );
}
