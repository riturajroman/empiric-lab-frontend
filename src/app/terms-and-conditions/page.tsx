import { redirect } from "next/navigation";

/** Previous route name — redirect to match live site URL. */
export default function TermsAndConditionsRedirectPage() {
  redirect("/terms-conditions");
}
