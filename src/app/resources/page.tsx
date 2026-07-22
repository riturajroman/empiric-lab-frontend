import { redirect } from "next/navigation";

/** Resources index — land on the first resource listing for now. */
export default function ResourcesIndexPage() {
  redirect("/resources/reference-books");
}
