import { redirect } from "next/navigation";

/** Legacy footer path — match live site URL. */
export default function RefundPolicyRedirectPage() {
  redirect("/cancellations-and-refund-policy");
}
