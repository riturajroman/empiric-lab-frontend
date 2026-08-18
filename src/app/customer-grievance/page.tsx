import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Customer Grievance | Empiric Management Solutions",
  description:
    "Customer grievance and complaints handling policy for Empiric Management Solutions.",
};

export default function CustomerGrievancePage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="border-b border-[#E8EEF5] bg-white">
          <div className="container py-8 sm:py-10 lg:py-12">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "grievance", label: "Customer Grievance" },
              ]}
            />
            <h1 className="mt-5 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-[42px]">
              Customer Grievance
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
              <h2 className="font-heading text-base font-bold tracking-wide text-[#0B1B33] sm:text-lg">
                Purpose:
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                The company &quot;Empiric Management Solutions&quot; is dedicated
                to providing excellent customer service and maintaining a healthy
                customer relationship at all levels. We have a Complaints Policy
                to ensure all complaints are handled as efficiently and
                effectively as possible. As a customer of ours, you are entitled
                to make a complaint to us. The following outlines our policy and
                procedures for the handling of verbal and written complaints.
              </p>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] sm:text-lg">
                Summary:
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                We want to resolve your complaints as soon as possible. Please
                call our customer service at{" "}
                <a
                  href="mailto:info@empiriclab.in"
                  className="font-semibold text-primary-700 hover:underline"
                >
                  info@empiriclab.in
                </a>{" "}
                and we&apos;ll do our best to fix any problems you may be having
                with our service, as soon as possible.
              </p>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] sm:text-lg">
                Our responsibilities:
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                <li>
                  To provide a fast, efficient, fair and structured mechanism for
                  handling complaints.
                </li>
                <li>
                  Keep customers informed as to the progress of their
                  complaint and the expected time frame for resolution.
                </li>
              </ul>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] sm:text-lg">
                Procedure:
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                The person who receives an email/written/phone or in person
                complaint should:
              </p>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                <li>Write down the facts of the complaint</li>
                <li>Take the complainant&apos;s name, address and telephone number</li>
                <li>Tell the complainant that we have a complaints procedure</li>
                <li>
                  Tell the complainant what will happen next and how long it will
                  take
                </li>
                <li>
                  Where appropriate, ask the complainant to send a written account
                  by post or by email so that the complaint is recorded in the
                  complainant&apos;s own words
                </li>
              </ol>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] sm:text-lg">
                Handling your complaint
              </h2>
              <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                <li>
                  Upon receiving a complaint, we will acknowledge your matter via
                  telephone or in writing within 2 business days.
                </li>
                <li>
                  If your complaint is urgent, such as where you have made a
                  payment for a class and the class details (login etc) are not
                  received even 2 days prior to the start of the training class,
                  payment is completed on your end for training, but you
                  didn&apos;t get the acknowledgment etc we will prioritize your
                  complaint and attempt to resolve it within 2 working days. If we
                  cannot, we will explain why and the reasons for taking longer.
                </li>
                <li>
                  We will keep you informed of the progress of your complaint,
                  proposed actions and the expected timeframe for resolution.
                </li>
                <li>
                  Our goal is to resolve complaints in a timely manner and we will
                  generally resolve a matter within 20 calendar days.
                </li>
                <li>We will advise you of the outcome of your complaint.</li>
                <li>
                  Where you have requested that we do so, we will advise you in
                  writing.
                </li>
                <li>
                  We may impose a charge for handling your complaint in special
                  circumstances. For example, we may charge you a fee where your
                  complaint requires us to retrieve archived records that are more
                  than 6 months old.
                </li>
                <li>
                  Stage One: Early resolution: The best place to raise concerns
                  for early and speedy resolution is to email our support team at{" "}
                  <a
                    href="mailto:info@empiriclab.in"
                    className="font-semibold text-primary-700 hover:underline"
                  >
                    info@empiriclab.in
                  </a>{" "}
                  stating the challenge you are facing/faced with all the details.
                </li>
                <li>
                  Stage two: Grievance review: If you are dissatisfied with the
                  outcome of how the complaint was handled, and you want to talk
                  to our team please do call / reach out to and or contact us at{" "}
                  <a
                    href="mailto:koti@empiriclab.in"
                    className="font-semibold text-primary-700 hover:underline"
                  >
                    koti@empiriclab.in
                  </a>
                </li>
              </ul>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] sm:text-lg">
                Stage One:
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                Your complaint will be formally acknowledged within 48 hours and
                will be logged into our customer feedback register within 2 working
                days. An acknowledgement will confirm details of the complaint
                and when the complainant can expect a reply. Within 5 working days
                after sending the acknowledgment, a detailed reply of the course of
                resolution will be sent to the complainant. Upon the acceptance of
                the resolution suggestion from the complainant, the matter will be
                resolved within 10 working days after the complainant acceptance
                reply.
              </p>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] sm:text-lg">
                Escalation
              </h2>
              <h3 className="mt-4 font-heading text-sm font-bold tracking-wide text-[#0B1B33] sm:text-base">
                Step Two:
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                If the complainant feels that the problem has not been
                satisfactorily resolved at Stage One, they can request that the
                complaint is reviewed at the next level, Escalation. At this stage,
                the complaint will be passed to Managing partner. Your request for
                review will be acknowledged within 5 working days of receiving
                it. The acknowledgment will confirm who will be dealing with the
                case and when the complainant can expect a reply. Within 5 working
                days after sending the Managing Partner may investigate the facts
                of the case themselves. This may involve reviewing the case and
                speaking with the person who dealt with the complaint at Stage
                One. Stage two complaints will receive a definitive reply within
                10 working days. If this is not possible because for example, the
                details are not fully received like payment details from a bank
                etc, a progress report will be sent with an indication of when a
                full reply will be given. The decision taken at this stage is final
              </p>

              <h3 className="mt-8 font-heading text-sm font-bold tracking-wide text-[#0B1B33] sm:text-base">
                Step Three:
              </h3>
              <h3 className="mt-4 font-heading text-sm font-bold tracking-wide text-[#0B1B33] sm:text-base">
                Arbitration:
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                If the complainant is still not satisfied with the outcome of the
                complaint, they can approach the local arbitrator under the
                jurisdiction of Hyderabad, Telangana only.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
