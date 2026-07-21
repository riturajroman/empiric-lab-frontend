import { getCourseNextStepCtaData } from "@/data/courses";
import CourseNextStepCta from "./CourseNextStepCta";

export default async function CourseNextStepSection() {
  const data = await getCourseNextStepCtaData();
  return <CourseNextStepCta data={data} />;
}
