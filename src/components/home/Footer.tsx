import Image from "next/image";
import Link from "next/link";
import { getFooterData } from "@/data/home";
import FooterLinkColumn from "./FooterLinkColumn";

export default async function Footer() {
  const data = await getFooterData();

  return (
    <footer className="relative overflow-hidden bg-[#F5F6F8]">
      {/* Branding + nav */}
      <div className="container relative py-9.5 sm:py-11.5 lg:py-13.5">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,280px)_repeat(3,minmax(0,1fr))_auto] lg:gap-8 xl:gap-10">
          <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
            <Link href="/" className="shrink-0 self-start -mt-2">
              <Image
                src="/logo.png"
                alt="Empiric Management Solutions"
                width={240}
                height={134}
                sizes="200px"
                className="h-24 w-auto sm:h-28 mix-blend-darken"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-black">{data.description}</p>
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={`tel:${data.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-3 font-bold text-black transition hover:text-secondary-700"
              >
                <Image src="/images/footer/icon-phone.svg" alt="" width={18} height={18} />
                {data.phone}
              </a>
              <a
                href={`mailto:${data.email}`}
                className="flex items-center gap-3 font-bold text-black transition hover:text-secondary-700"
              >
                <Image src="/images/footer/icon-mail.svg" alt="" width={20} height={16} />
                {data.email}
              </a>
            </div>
          </div>

          {data.linkGroups.map((group) => (
            <FooterLinkColumn key={group.id} heading={group.heading} links={group.links} />
          ))}

          <div className="flex flex-col gap-3 sm:gap-4">
            <h3 className="border-b border-[#131822]/80 pb-2 text-base font-semibold text-black">
              Connect
            </h3>
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              {data.socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-xl bg-[#E7E8E9] transition hover:bg-secondary-300/40 hover:scale-105 sm:size-11"
                >
                  <span className="relative block size-5 sm:size-6">
                    <Image
                      src={social.icon}
                      alt=""
                      fill
                      sizes="24px"
                      className="object-contain"
                    />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Certifications & courses */}
      <div className="relative border-t border-[#9D9EA7]/60">
        <div className="container py-7.5 sm:py-9.5 lg:py-11.5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div>
              <p className="text-xs font-medium tracking-[1.2px] text-black uppercase">
                Explore Every Learning Path
              </p>
              <h3 className="mt-1 font-heading text-2xl font-bold text-black sm:text-[28px]">
                All Certifications &amp; Courses
              </h3>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center rounded-xl border border-primary-700 bg-[#5995E7] px-4 py-1.5 text-sm font-bold text-white">
              {data.activeProgramsLabel}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 sm:mt-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:gap-8">
            {data.learningPaths.map((group) => (
              <FooterLinkColumn
                key={group.id}
                heading={group.heading}
                links={group.links}
                uppercaseHeading
              />
            ))}
          </div>
        </div>
      </div>

      {/* Payment logos */}
      <div className="relative bg-white">
        <div className="mx-auto w-full max-w-360 px-5 py-2 sm:px-8 lg:px-12 xl:px-16">
          <Image
            src="/images/footer/payment-methods.png"
            alt="Accepted payment methods: Amex, Apple Pay, Google Pay, Diners Club, Mastercard, Discover, Visa, Shop Pay"
            width={1340}
            height={90}
            className="h-auto w-full"
            style={{ height: "auto" }}
            priority={false}
          />
        </div>
      </div>
    </footer>
  );
}
