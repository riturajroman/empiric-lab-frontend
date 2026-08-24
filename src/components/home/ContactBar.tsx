import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { getFooterData } from "@/data/home";
import FloatingActions from "./FloatingActions";

/**
 * Fixed bottom contact strip — 3 equal columns in the container.
 * Orange highlight starts at Drop a Query and continues to the right edge.
 */
export default async function ContactBar() {
  const { copyrightContacts } = await getFooterData();

  return (
    <>
      {/* Reserve space so page content isn’t covered by the fixed bar */}
      <div className="h-10 sm:h-11" aria-hidden />

      <FloatingActions />

      <section
        aria-label="Contact"
        className="fixed inset-x-0 bottom-0 z-50 h-10 overflow-hidden text-white shadow-[0_-4px_20px_rgba(0,0,0,0.12)] sm:h-11"
        style={{ backgroundColor: "#1C59AA" }}
      >
        {/* Diagonal stripe texture on blue */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, transparent 0, transparent 6px, rgba(0,0,0,0.1) 6px, rgba(0,0,0,0.1) 7px)",
          }}
        />

        <div className="container relative z-1 grid h-full grid-cols-2 sm:grid-cols-3">
          <a
            href={`mailto:${copyrightContacts.email}`}
            className="hidden min-w-0 items-center gap-1.5 text-xs font-bold transition hover:opacity-85 sm:flex sm:gap-2.5 sm:text-sm"
          >
            <Image
              src="/images/footer/icon-mail.svg"
              alt=""
              width={18}
              height={14}
              className="shrink-0 brightness-0 invert"
            />
            <span className="truncate">{copyrightContacts.email}</span>
          </a>

          <a
            href={`tel:${copyrightContacts.phone.replace(/\s/g, "")}`}
            className="flex min-w-0 items-center justify-center gap-1.5 px-1 text-xs font-bold transition hover:opacity-85 sm:gap-2.5 sm:text-sm"
          >
            <Image
              src="/images/footer/icon-phone.svg"
              alt=""
              width={16}
              height={16}
              className="shrink-0 brightness-0 invert"
            />
            <span className="truncate">{copyrightContacts.phone}</span>
          </a>

          <HashScrollLink
            href={copyrightContacts.queryHref}
            className="relative flex min-w-0 items-center justify-center gap-1.5 text-xs font-bold transition hover:brightness-110 sm:gap-2.5 sm:text-sm"
          >
            {/* Orange from this column through the viewport right edge */}
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 right-[-2000px] sm:right-[-3000px]"
              style={{ backgroundColor: "#EA4E1B" }}
            >
              <span
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, transparent 0, transparent 6px, rgba(0,0,0,0.12) 6px, rgba(0,0,0,0.12) 7px)",
                }}
              />
            </span>
            <Image
              src="/images/footer/icon-query.svg"
              alt=""
              width={18}
              height={18}
              className="relative shrink-0 brightness-0 invert"
            />
            <span className="relative truncate whitespace-nowrap">
              {copyrightContacts.queryLabel}
            </span>
          </HashScrollLink>
        </div>
      </section>
    </>
  );
}
