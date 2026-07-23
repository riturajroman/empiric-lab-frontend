import Link from "next/link";
import type { ContactEnquiryData } from "@/types/contact";
import ContactEnquiryForm from "./ContactEnquiryForm";

export default function ContactEnquirySection({
  data,
}: {
  data: ContactEnquiryData;
}) {
  const { form, direct } = data;

  return (
    <section id="enquiry" className="scroll-mt-28 bg-[#F3F5F8] py-14 sm:py-16 lg:py-20">
      <div className="container">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.55fr_1fr] lg:gap-7 xl:gap-8">
          <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:p-8 lg:p-10">
            <p className="text-xs font-bold tracking-[1.4px] text-secondary-700 uppercase sm:text-[13px]">
              {form.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[34px]">
              {form.heading}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#64748B] sm:text-base">
              {form.subtext}
            </p>

            <ContactEnquiryForm data={form} />
          </div>

          <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:p-8">
            <p className="text-xs font-bold tracking-[1.4px] text-secondary-700 uppercase sm:text-[13px]">
              {direct.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-[24px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[28px]">
              {direct.heading}
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#64748B]">
              {direct.subtext}
            </p>

            <ul className="mt-7 flex flex-col gap-3">
              {direct.channels.map((channel) => (
                <li key={channel.id}>
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      channel.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="flex items-start gap-3.5 rounded-xl border border-[#E2E8F0] px-3.5 py-3.5 transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC] sm:gap-4 sm:px-4 sm:py-4"
                  >
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1B33] font-heading text-xs font-bold text-white sm:size-11 sm:text-sm">
                      {channel.index}
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className="block text-sm text-[#64748B]">
                        {channel.label}
                      </span>
                      <span className="mt-0.5 block text-sm leading-6 font-bold text-[#0B1B33] sm:text-[15px]">
                        {channel.value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-2xl bg-[#FFF1E8] px-5 py-5 sm:px-6 sm:py-6">
              <p className="font-heading text-base font-bold text-[#0B1B33] sm:text-lg">
                {direct.org.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#475569]">
                {direct.org.body}
              </p>
              <Link
                href={direct.org.linkHref}
                className="mt-3 inline-block text-sm font-semibold text-secondary-700 underline underline-offset-4 transition hover:brightness-110"
              >
                {direct.org.linkLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
