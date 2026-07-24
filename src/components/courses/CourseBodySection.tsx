import { getCourseBodyData } from "@/data/courses";
import CourseBodyClient from "./CourseBodyClient";

export default async function CourseBodySection({
  courseSlug = "",
}: {
  courseSlug?: string;
}) {
  const data = await getCourseBodyData(courseSlug);
  return <CourseBodyClient data={data} />;
}
