import { getCourseNextStepCtaData } from "@/data/courses";
import CourseNextStepCta from "./CourseNextStepCta";

export default async function CourseNextStepSection({
  courseSlug = "",
}: {
  courseSlug?: string;
}) {
  const data = await getCourseNextStepCtaData(courseSlug);
  return <CourseNextStepCta data={data} />;
}
