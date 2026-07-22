import { redirect } from "next/navigation";

/** Legacy /courses URL — send visitors to the default category listing. */
export default function CoursesIndexRedirect() {
  redirect("/safe");
}
