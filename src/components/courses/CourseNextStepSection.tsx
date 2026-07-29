import { getCourseNextStepCtaData } from "@/data/courses";
import CourseNextStepCta from "./CourseNextStepCta";

export default async function CourseNextStepSection({
  category = "",
  courseSlug = "",
}: {
  category?: string;
  courseSlug?: string;
}) {
  const data = await getCourseNextStepCtaData(courseSlug, category);
  return <CourseNextStepCta data={data} />;
}
