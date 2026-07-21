import Image from "next/image";
import Link from "next/link";
import { getNavDropdowns, getNavLinks } from "@/data/home";
import HeaderNav from "./HeaderNav";
import MobileNav from "./MobileNav";

export default async function Header() {
  const [navLinks, navDropdowns] = await Promise.all([getNavLinks(), getNavDropdowns()]);
  const coursesDropdown = navDropdowns.find((d) => d.id === "courses");
  const resourcesDropdown = navDropdowns.find((d) => d.id === "resources");

  return (
    <header className="relative z-50 w-full bg-white">
      <nav className="container flex h-23.25 items-center justify-between gap-6">
        <Link href="/" className="relative h-13 w-23.25 shrink-0 sm:h-16.75 sm:w-30">
          <Image
            src="/images/header/logo.png"
            alt="Empiric Management Solutions"
            fill
            sizes="120px"
            className="object-contain"
            priority
          />
        </Link>

        <HeaderNav
          navLinks={navLinks}
          coursesDropdown={coursesDropdown}
          resourcesDropdown={resourcesDropdown}
        />

        <Link
          href="/contact-us"
          className="hidden shrink-0 rounded-[33px] bg-secondary-700 px-10 py-3 font-heading text-lg font-bold text-white shadow-[0px_4px_2px_rgba(0,0,0,0.25)] transition hover:brightness-105 lg:inline-flex"
        >
          Contact
        </Link>

        <MobileNav navLinks={navLinks} navDropdowns={navDropdowns} />
      </nav>
    </header>
  );
}
