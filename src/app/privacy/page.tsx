import { redirect } from "next/navigation";

/** Legacy short path used in forms. */
export default function PrivacyRedirectPage() {
  redirect("/privacy-policy");
}
