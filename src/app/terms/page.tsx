import { redirect } from "next/navigation";

/** Legacy short path — keep working for old links. */
export default function TermsRedirectPage() {
  redirect("/terms-conditions");
}
