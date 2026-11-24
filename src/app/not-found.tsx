import type { Metadata } from "next";
import Link from "next/link";
import HeaderLogo from "@/components/home/HeaderLogo";
import { CookieSettingsButton } from "@/components/privacy/CookieConsent";

export const metadata: Metadata = {
  title: "Page not found | Empiric Management Solutions",
};

const textLink = "rounded-sm font-semibold transition-colors hover:text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700";
const actionLink = "inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700 sm:text-base";

export default function NotFound() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex h-24 items-center justify-between gap-4 sm:h-28">
          <HeaderLogo />
          <Link href="/contact-us" className={`${textLink} text-sm text-slate-700 sm:text-base`}>
            Contact us
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center bg-linear-to-b from-white to-[#F8F9FB] py-10 sm:py-16 lg:py-20">
        <div className="container grid items-center gap-8 sm:gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="max-w-xl">
            <span aria-hidden className="brand-gradient mb-5 block h-1 w-12 rounded-full" />
            <h1 className="font-heading text-[clamp(2.25rem,5.5vw,4.5rem)] leading-[1.06] font-bold tracking-tight text-balance text-[#0B1B33]">
              Page not found
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600 sm:text-lg">
              The link may be outdated, or the page may have moved.
            </p>
            <nav aria-label="Find another page" className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              <Link href="/" className={`${actionLink} bg-primary-700 text-white shadow-sm hover:bg-primary-800`}>
                Back to home
              </Link>
              <Link href="/courses" className={`${actionLink} border border-primary-700 bg-white text-primary-700 hover:bg-primary-50`}>
                Explore courses
              </Link>
            </nav>
          </div>

          <div
            aria-hidden
            className="relative isolate grid min-h-38 place-items-center overflow-hidden rounded-[1.75rem] border border-[#F6D9C8] bg-[#FFF4ED] px-4 py-6 shadow-[0_20px_70px_-42px_rgba(234,78,26,0.55)] sm:min-h-54 lg:aspect-5/4 lg:rounded-[2rem]"
          >
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_15%,#FFDEC9,transparent_65%),radial-gradient(ellipse_at_5%_90%,#DFECFF,transparent_65%)]" />
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#1D59AB_1px,transparent_1px)] bg-size-[22px_22px] opacity-15" />
            <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[72%] -translate-1/2 rounded-full border border-white/85" />
            <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[90%] -translate-1/2 rounded-full border border-white/65" />
            <span className="bg-linear-to-br from-[#0B1B33] to-primary-700 bg-clip-text font-heading text-[clamp(5.25rem,15vw,12rem)] leading-none font-extrabold tracking-[-0.09em] text-transparent tabular-nums lg:text-[clamp(7.5rem,13vw,12rem)]">
              404
            </span>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <nav aria-label="Legal" className="container flex flex-wrap gap-x-5 gap-y-2 py-5 text-sm text-slate-600 sm:gap-x-7 sm:py-6">
          <Link href="/privacy-policy" className={textLink}>Privacy Policy</Link>
          <Link href="/terms-conditions" className={textLink}>Terms and Conditions</Link>
          <Link href="/cookie-policy" className={textLink}>Cookie Policy</Link>
          <CookieSettingsButton className={`${textLink} cursor-pointer`} />
        </nav>
      </footer>
    </>
  );
}
