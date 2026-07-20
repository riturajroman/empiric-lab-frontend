import Image from "next/image";
import Link from "next/link";
import { getFooterData } from "@/data/home";

/**
 * Fixed bottom contact / CTA strip — compact, seamless, container-aligned.
 */
export default async function ContactBar() {
  const { copyrightContacts } = await getFooterData();

  return (
    <>
      {/* Reserve space so page content isn’t covered by the fixed bar */}
      <div className="h-10 sm:h-11" aria-hidden />

      <section
        aria-label="Contact"
        className="fixed inset-x-0 bottom-0 z-50 h-10 overflow-hidden rounded-t-2xl text-white shadow-[0_-4px_20px_rgba(0,0,0,0.12)] sm:h-11"
        style={{ backgroundColor: "#1C59AA" }}
      >
        {/* Diagonal stripe texture */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, transparent 0, transparent 6px, rgba(0,0,0,0.1) 6px, rgba(0,0,0,0.1) 7px)",
          }}
        />

        {/* Orange pill — full-bleed to the right edge */}
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 z-0 w-[42%] max-w-[380px] rounded-l-full sm:w-[28%] sm:min-w-[220px]"
          style={{ backgroundColor: "#EA4E1B" }}
        >
          <span
            className="absolute inset-0 rounded-l-full opacity-40"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, transparent 0, transparent 6px, rgba(0,0,0,0.12) 6px, rgba(0,0,0,0.12) 7px)",
            }}
          />
        </div>

        {/* Same container + padding as header / sections */}
        <div className="container relative z-1 flex h-full items-center justify-between">
          <a
            href={`mailto:${copyrightContacts.email}`}
            className="flex items-center gap-2 text-xs font-bold transition hover:opacity-85 sm:gap-2.5 sm:text-sm"
          >
            <Image
              src="/images/footer/icon-mail.svg"
              alt=""
              width={18}
              height={14}
              className="brightness-0 invert"
            />
            {copyrightContacts.email}
          </a>

          <a
            href={`tel:${copyrightContacts.phone.replace(/\s/g, "")}`}
            className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 text-sm font-bold transition hover:opacity-85 sm:flex"
          >
            <Image
              src="/images/footer/icon-phone.svg"
              alt=""
              width={16}
              height={16}
              className="brightness-0 invert"
            />
            {copyrightContacts.phone}
          </a>

          <Link
            href={copyrightContacts.queryHref}
            className="flex items-center gap-2 text-xs font-bold transition hover:brightness-110 sm:gap-2.5 sm:text-sm"
          >
            <Image
              src="/images/footer/icon-query.svg"
              alt=""
              width={18}
              height={18}
              className="brightness-0 invert"
            />
            <span className="whitespace-nowrap">{copyrightContacts.queryLabel}</span>
          </Link>
        </div>
      </section>
    </>
  );
}
