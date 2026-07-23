import { redirect } from "next/navigation";

/** Match old live site URL casing. */
export default function CustomerGrievanceLegacyRedirectPage() {
  redirect("/customer-grievance");
}
