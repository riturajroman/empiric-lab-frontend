import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy | Empiric Management Solutions",
  description:
    "Privacy and communication policy for EMS (Empiric Management Solutions) services and website.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="border-b border-[#E8EEF5] bg-white">
          <div className="container py-8 sm:py-10 lg:py-12">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "privacy", label: "Privacy Policy" },
              ]}
            />
            <h1 className="mt-5 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-[42px]">
              Privacy Policy
            </h1>
          </div>
        </section>

        <section className="relative overflow-hidden py-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-20 size-72 rounded-full bg-[#FFE4D6]/70 blur-3xl sm:size-96"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -left-24 size-80 rounded-full bg-[#FFD8C8]/60 blur-3xl sm:size-112"
          />

          <div className="container relative">
            <div className="rounded-2xl border border-[#EEF2F7] bg-white px-6 py-10 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:px-10 lg:px-12">
              <h2 className="font-heading text-base font-bold tracking-wide text-[#0B1B33] uppercase sm:text-lg">
                Communication Policy
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                <li>
                  By accepting these terms and conditions, the customer accepts
                  that EMS (Empiric Management Solutions) may send the alerts to
                  the mobile phone number/email provided by the customer while
                  registering for the service or to any such number replaced
                  and/or informed by the customer.
                </li>
                <li>
                  The customer acknowledges that the alerts will be received only
                  if the mobile phone is in &apos;On&apos; mode to receive the
                  SMS/Call.
                </li>
                <li>
                  If the mobile phone is in &apos;Off&apos; mode then the
                  customer may not get / get after a delay any alerts sent
                  during such period.
                </li>
                <li>The email provided by the customer should be valid.</li>
                <li>
                  EMS (Empiric Management Solutions) will not share your personal
                  information (Mobile No. / email / your personal details) with
                  any third party unless as required by law of the land.
                </li>
                <li>
                  EMS (Empiric Management Solutions) will make best efforts to
                  provide the service and it shall be deemed that the customer
                  shall have received the information sent by EMS (Empiric
                  Management Solutions) as an alert on the mobile phone
                  number/email provided during the course of booking and EMS
                  (Empiric Management Solutions) shall not be under any
                  obligation to confirm the authenticity of the person(s)
                  receiving the alert.
                </li>
                <li>
                  The customer cannot hold EMS (Empiric Management Solutions)
                  liable for non-availability of the service in any manner
                  whatsoever.
                </li>
                <li>
                  By accepting these terms and conditions, the customer
                  acknowledges and agrees that EMS (Empiric Management Solutions)
                  representative may call the mobile phone number provided by the
                  customer while registering for the service or to any such
                  number replaced and/or informed by the customer, for the
                  purpose of collecting feedback from the customer regarding
                  their facilities and/or services of the EMS (Empiric
                  Management Solutions) or as deemed necessary.
                </li>
              </ul>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] uppercase sm:text-lg">
                Modification of this Agreement
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                <li>
                  EMS (Empiric Management Solutions) reserves the right to
                  change, modify, add, or remove portions of this Agreement
                  (each, a &quot;Change&quot;) at any time by posting
                  notification to the Site or otherwise communicating the
                  notification to you in a suitable mode.
                </li>
                <li>
                  The changes will become effective, and shall be deemed accepted
                  by you, 24 hours after the initial posting and shall apply
                  immediately on a going-forward basis with respect to payment
                  transactions initiated after the posting date.
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
