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
      <nav className="container flex h-24 items-center justify-between gap-6 sm:h-28">
        <Link href="/" className="shrink-0">
          <Image
            src="/logo.png"
            alt="Empiric Management Solutions"
            width={2752}
            height={1536}
            sizes="(max-width: 640px) 275px, 300px"
            className="h-20 w-auto sm:h-22"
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
