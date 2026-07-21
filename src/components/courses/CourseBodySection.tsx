import { getCourseBodyData } from "@/data/courses";
import CourseBodyClient from "./CourseBodyClient";

export default async function CourseBodySection() {
  const data = await getCourseBodyData();
  return <CourseBodyClient data={data} />;
}
