import Image from "next/image";
import Link from "next/link";
import { getFooterData } from "@/data/home";
import { CookieSettingsButton } from "@/components/privacy/CookieConsent";
import {
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
  FaYoutube,
  FaInstagram,
} from "react-icons/fa6";
import FooterLinkColumn from "./FooterLinkColumn";
import FooterPaymentStrip from "./FooterPaymentStrip";

function renderSocialIcon(id: string, label: string, fallbackIcon?: string) {
  const key = `${id} ${label}`.toLowerCase();
  if (key.includes("facebook") || key.includes("fb")) {
    return (
      <FaFacebookF
        className="size-4.5 text-[#1877F2] transition-transform duration-200 group-hover:scale-110 sm:size-5"
        aria-hidden
      />
    );
  }
  if (key.includes("twitter") || key.includes("x")) {
    return (
      <FaXTwitter
        className="size-4 text-black transition-transform duration-200 group-hover:scale-110 sm:size-4.5"
        aria-hidden
      />
    );
  }
  if (key.includes("linkedin")) {
    return (
      <FaLinkedinIn
        className="size-4.5 text-[#0A66C2] transition-transform duration-200 group-hover:scale-110 sm:size-5"
        aria-hidden
      />
    );
  }
  if (key.includes("youtube")) {
    return (
      <FaYoutube
        className="size-5 text-[#FF0000] transition-transform duration-200 group-hover:scale-110 sm:size-5.5"
        aria-hidden
      />
    );
  }
  if (key.includes("instagram") || key.includes("insta")) {
    return (
      <FaInstagram
        className="size-4.5 text-[#E4405F] transition-transform duration-200 group-hover:scale-110 sm:size-5"
        aria-hidden
      />
    );
  }
  if (fallbackIcon) {
    return (
      <span className="relative block size-5 sm:size-6">
        <Image
          src={fallbackIcon}
          alt=""
          fill
          sizes="24px"
          className="object-contain"
        />
      </span>
    );
  }
  return null;
}

function distributeIntoColumns<T extends { links: unknown[] }>(
  items: T[],
  numCols: number,
): T[][] {
  const cols: T[][] = Array.from({ length: numCols }, () => []);
  const colHeights = Array.from({ length: numCols }, () => 0);

  // Sort by count descending so larger categories get placed first into distinct columns
  const sorted = [...items].sort((a, b) => b.links.length - a.links.length);

  for (const item of sorted) {
    let minIndex = 0;
    for (let i = 1; i < numCols; i++) {
      if (colHeights[i] < colHeights[minIndex]) {
        minIndex = i;
      }
    }
    cols[minIndex].push(item);
    colHeights[minIndex] += item.links.length + 3;
  }

  return cols;
}

export default async function Footer() {
  const data = await getFooterData();

  const desktop4Cols = distributeIntoColumns(data.learningPaths, 4);
  const tablet3Cols = distributeIntoColumns(data.learningPaths, 3);
  const tablet2Cols = distributeIntoColumns(data.learningPaths, 2);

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
            <p className="max-w-sm text-sm leading-relaxed text-black">
              {data.description}
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={`tel:${data.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-3 font-bold text-black transition hover:text-secondary-700"
              >
                <Image
                  src="/images/footer/icon-phone.svg"
                  alt=""
                  width={18}
                  height={18}
                />
                {data.phone}
              </a>
              <a
                href={`mailto:${data.email}`}
                className="flex items-center gap-3 font-bold text-black transition hover:text-secondary-700"
              >
                <Image
                  src="/images/footer/icon-mail.svg"
                  alt=""
                  width={20}
                  height={16}
                />
                {data.email}
              </a>
            </div>
          </div>

          {data.linkGroups.map((group) => (
            <FooterLinkColumn
              key={group.id}
              heading={group.heading}
              links={group.links}
              extraItem={group.id === "legal" && (
                <CookieSettingsButton className="cursor-pointer text-left text-sm text-black transition-colors hover:text-secondary-700" />
              )}
            />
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
                  className="group flex size-10 items-center justify-center rounded-xl bg-[#E7E8E9] shadow-xs transition-all duration-200 hover:bg-white hover:shadow-md hover:scale-105 sm:size-11"
                >
                  {renderSocialIcon(social.id, social.label, social.icon)}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Certifications & courses — live categories (4 cols desktop, 3 cols small desktop, 2 cols tablet, 1 col mobile) */}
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

          {/* Mobile (1 col) */}
          <div className="mt-8 flex flex-col gap-8 sm:hidden">
            {data.learningPaths.map((group) => (
              <FooterLinkColumn
                key={group.id}
                heading={group.heading}
                links={group.links}
                uppercaseHeading
              />
            ))}
          </div>

          {/* Tablet (2 cols) */}
          <div className="mt-8 hidden grid-cols-2 gap-8 sm:grid md:hidden">
            {tablet2Cols.map((col, idx) => (
              <div key={idx} className="flex flex-col gap-8">
                {col.map((group) => (
                  <FooterLinkColumn
                    key={group.id}
                    heading={group.heading}
                    links={group.links}
                    uppercaseHeading
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Small Desktop / Laptop (3 cols) */}
          <div className="mt-8 hidden grid-cols-3 gap-8 md:grid lg:hidden">
            {tablet3Cols.map((col, idx) => (
              <div key={idx} className="flex flex-col gap-8">
                {col.map((group) => (
                  <FooterLinkColumn
                    key={group.id}
                    heading={group.heading}
                    links={group.links}
                    uppercaseHeading
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Desktop (4 cols) */}
          <div className="mt-8 hidden grid-cols-4 gap-8 lg:grid">
            {desktop4Cols.map((col, idx) => (
              <div key={idx} className="flex flex-col gap-8">
                {col.map((group) => (
                  <FooterLinkColumn
                    key={group.id}
                    heading={group.heading}
                    links={group.links}
                    uppercaseHeading
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <FooterPaymentStrip copyright={data.copyright} />
    </footer>
  );
}
