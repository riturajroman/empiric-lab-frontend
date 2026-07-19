import Image from "next/image";
import Link from "next/link";
import { getNavDropdowns, getNavLinks } from "@/data/home";
import NavDropdownMenu from "./NavDropdownMenu";
import MobileNav from "./MobileNav";

export default async function Header() {
  const [navLinks, navDropdowns] = await Promise.all([getNavLinks(), getNavDropdowns()]);
  const coursesDropdown = navDropdowns.find((d) => d.id === "courses");
  const resourcesDropdown = navDropdowns.find((d) => d.id === "resources");

  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      <nav className="container flex h-[93px] items-center justify-between gap-6">
        <Link href="/" className="relative h-[52px] w-[93px] shrink-0 sm:h-[67px] sm:w-[120px]">
          <Image
            src="/images/header/logo.png"
            alt="Empiric Management Solutions"
            fill
            sizes="120px"
            className="object-contain"
            priority
          />
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          <Link
            href={navLinks[0].href}
            className="border-b-2 border-secondary-700 pb-1.5 font-medium text-secondary-700"
          >
            {navLinks[0].label}
          </Link>

          {coursesDropdown && <NavDropdownMenu dropdown={coursesDropdown} />}

          {navLinks.slice(1, 3).map((link) => (
            <Link key={link.id} href={link.href} className="pb-1 font-medium text-black hover:text-secondary-700">
              {link.label}
            </Link>
          ))}

          {resourcesDropdown && <NavDropdownMenu dropdown={resourcesDropdown} />}

          {navLinks.slice(3).map((link) => (
            <Link key={link.id} href={link.href} className="pb-1 font-medium text-black hover:text-secondary-700">
              {link.label}
            </Link>
          ))}
        </div>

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
