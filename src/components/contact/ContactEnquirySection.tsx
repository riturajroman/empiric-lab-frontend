import Link from "next/link";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import type { ContactEnquiryData } from "@/types/contact";
import ContactEnquiryForm from "./ContactEnquiryForm";

function renderChannelIcon(id: string) {
  switch (id.toLowerCase()) {
    case "call":
    case "phone":
    case "tel":
      return <Phone className="size-4.5 text-white sm:size-5" strokeWidth={2} />;
    case "email":
    case "mail":
      return <Mail className="size-4.5 text-white sm:size-5" strokeWidth={2} />;
    case "whatsapp":
      return <FaWhatsapp className="size-5 text-white sm:size-5.5" />;
    case "address":
    case "visit":
    case "location":
    case "map":
      return <MapPin className="size-4.5 text-white sm:size-5" strokeWidth={2} />;
    default:
      return <MessageSquare className="size-4.5 text-white sm:size-5" strokeWidth={2} />;
  }
}

export default function ContactEnquirySection({
  data,
}: {
  data: ContactEnquiryData;
}) {
  const { form, direct } = data;

  return (
    <section className="bg-[#F3F5F8] py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.55fr_1fr] lg:gap-7 xl:gap-8">
          <div
            id="enquiry"
            className="rounded-3xl bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:p-7 lg:p-8"
          >
            <p className="text-xs font-bold tracking-[1.4px] text-secondary-700 uppercase sm:text-[13px]">
              {form.eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-[24px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[28px] lg:text-[30px]">
              {form.heading}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#64748B] sm:text-[15px]">
              {form.subtext}
            </p>

            <ContactEnquiryForm data={form} />
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:p-8">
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
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1B33] text-white sm:size-11">
                      {renderChannelIcon(channel.id)}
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
