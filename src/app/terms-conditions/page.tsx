import type { Metadata } from "next";
import { LockKeyhole, Pencil, Smartphone } from "lucide-react";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Terms and Conditions | Empiric Management Solutions",
  description:
    "Terms and conditions for using Empiric Management Solutions (EMS) services and website.",
};

export default function TermsAndConditionsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="border-b border-[#E8EEF5] bg-white">
          <div className="container py-8 sm:py-10 lg:py-12">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "terms", label: "Terms and Conditions" },
              ]}
            />
            <h1 className="mt-5 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-[42px]">
              Terms and Conditions
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[#64748B] sm:text-lg">
              Please read these terms carefully before using our site or
              services.
            </p>
          </div>
        </section>

        <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -left-28 size-72 rounded-full bg-[#FFE4D6]/70 blur-3xl sm:size-96"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-[#FFD8C8]/60 blur-3xl sm:size-112"
          />

          <div className="container relative">
            <div className="max-w-4xl">
              <h2 className="font-heading text-sm font-bold tracking-[0.04em] text-[#0B1B33] uppercase sm:text-base">
                By accessing or using the Site or by using the Services (defined
                below)&nbsp;:-
              </h2>
              <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                <li>
                  You agree to be bound by the terms and conditions set forth
                  below, including any additional guidelines and future
                  modifications as updated from time to time.
                </li>
                <li>
                  If at any time you do not agree to these terms and conditions
                  or do not wish to be bound by these terms and conditions, you
                  may not access or use the Site and should immediately
                  terminate your use of the Services and if needed get in touch
                  with us.
                </li>
              </ul>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6 lg:mt-14 lg:gap-8">
              <article className="rounded-2xl border border-[#EEF2F7] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-7">
                <LockKeyhole
                  className="size-9 text-secondary-700 sm:size-10"
                  strokeWidth={1.6}
                />
                <h3 className="mt-5 font-heading text-base font-bold tracking-wide text-secondary-700 uppercase sm:text-lg">
                  Eligibility
                </h3>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155]">
                  <li>
                    The service is not available to persons under the age of 18
                    or to anyone previously suspended or removed from the
                    service by EMS (Empiric Management Solutions).
                  </li>
                  <li>
                    By accepting these Terms &amp; Conditions or by otherwise
                    using the Services or the Site, You represent that You are
                    at least 18 years of age and have not been previously
                    suspended or removed from the Services.
                  </li>
                </ul>
              </article>

              <article className="rounded-2xl border border-[#EEF2F7] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-7">
                <Pencil
                  className="size-9 text-secondary-700 sm:size-10"
                  strokeWidth={1.6}
                />
                <h3 className="mt-5 font-heading text-base font-bold tracking-wide text-secondary-700 uppercase sm:text-lg">
                  Coupon Redemption/Discounts
                </h3>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155]">
                  <li>
                    Coupon REDEMPTION / DISCOUNTS are purely subject to standard
                    and specified terms and conditions mentioned by the
                    respective retailer/Reseller policy / EMS (Empiric
                    Management Solutions) and updated from time to time.
                  </li>
                  <li>
                    Discounts are issued on behalf of the respective
                    retailer/re-seller/EMS (Empiric Management Solutions).
                  </li>
                  <li>
                    Hence, any damages or losses incurred by the end user by
                    using the coupon is not the responsibility of EMS (Empiric
                    Management Solutions).
                  </li>
                  <li>
                    Total discount for a user cannot be more than 20% of his
                    base payment.
                  </li>
                </ul>
              </article>

              <article className="rounded-2xl border border-[#EEF2F7] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-7">
                <Smartphone
                  className="size-9 text-secondary-700 sm:size-10"
                  strokeWidth={1.6}
                />
                <h3 className="mt-5 font-heading text-base font-bold tracking-wide text-secondary-700 uppercase sm:text-lg">
                  Modification of this Agreement
                </h3>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155]">
                  <li>
                    EMS (Empiric Management Solutions) reserves the right to
                    change, modify, add or remove portions of this Agreement
                    (each, a &quot;Change&quot;) at any time by posting
                    notification on the Site or otherwise communicating the
                    notification to you or updated here as necessary.
                  </li>
                  <li>
                    The changes will become effective, and shall be deemed
                    accepted by you, 24 hours after the initial posting and
                    shall apply immediately on a going-forward basis with
                    respect to payment transactions initiated after the posting
                    date.
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
