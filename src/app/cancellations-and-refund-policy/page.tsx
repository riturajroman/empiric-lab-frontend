import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Cancellations and Refund Policy | Empiric Management Solutions",
  description:
    "Cancellation and refund policy for EMS (Empiric Management Solutions) public classes, webinars, online courses, and workshops.",
};

export default function CancellationsAndRefundPolicyPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="border-b border-[#E8EEF5] bg-white">
          <div className="container py-8 sm:py-10 lg:py-12">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                {
                  id: "cancellations",
                  label: "Cancellations and Refund Policy",
                },
              ]}
            />
            <h1 className="mt-5 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] uppercase sm:text-4xl lg:text-[42px]">
              Cancellations and Refund Policy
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
              <p className="text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                This will include registrant application to any of EMS (Empiric
                Management Solutions) scheduled public
                classes/classes/webinars/online courses/workshops, and where the
                registrant has already paid for the class. The below T&amp;C
                would not apply to registrants signing up by way of a Purchase
                Order. All cancellations and reschedules must be notified over
                email without fail.
              </p>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] uppercase sm:text-lg">
                1) Cancellations by Customer
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                If you cancel 7 days or more before the start of the course, you
                will receive a 80% refund. For any cancellations made after 7
                days, we will allow a one-time transfer into the next available
                course and will not be entertained for a refund.
              </p>

              <h2 className="mt-10 font-heading text-base font-bold tracking-wide text-[#0B1B33] uppercase sm:text-lg">
                2) Cancellations / Reschedules by EMS (Empiric Management
                Solutions)
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#334155] sm:text-base sm:leading-8">
                <li>
                  EMS (Empiric Management Solutions) reserves the right to cancel
                  or reschedule a class at any time, including but not limited
                  to insufficient registrations, classroom or trainer
                  unavailability, or if the trainer cannot attend due to
                  unforeseen circumstances.
                </li>
                <li>
                  You are advised to consult EMS (Empiric Management Solutions)
                  support team prior to making any travel arrangements for
                  training.
                </li>
                <li>
                  EMS (Empiric Management Solutions) is not liable for any
                  direct, indirect, consequential or special damages that may be
                  incurred due to a cancellation of a scheduled class,
                  including, but not limited to cancellation penalties owing to
                  transportation or accommodation arrangements.
                </li>
                <li>
                  Registrants would not be charged for the training and would be
                  offered full credit towards a future workshop/training/online
                  training/workshop or a full refund minus the applicable taxes
                  as per the wishes of the registrant.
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
