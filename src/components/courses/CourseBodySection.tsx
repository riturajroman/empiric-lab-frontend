import { getCourseBodyData } from "@/data/courses";
import CourseBodyClient from "./CourseBodyClient";

export default async function CourseBodySection({
  category = "",
  courseSlug = "",
}: {
  category?: string;
  courseSlug?: string;
}) {
  const data = await getCourseBodyData(courseSlug, category);
  return <CourseBodyClient data={data} />;
}
