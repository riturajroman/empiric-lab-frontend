import Image from "next/image";
import Link from "next/link";
import HeaderContactLink from "@/components/home/HeaderContactLink";
import { getCoursesMegaMenuData } from "@/data/category";
import { getNavItems } from "@/data/home";
import PromoTopBar from "@/components/layout/PromoTopBar";
import type { MobileNavProps } from "@/types/home";
import CoursesMegaMenu from "./CoursesMegaMenu";
import HeaderNav from "./HeaderNav";
import MobileNav from "./MobileNav";

export default async function Header() {
  const [navItems, coursesMegaMenu] = await Promise.all([
    getNavItems(),
    getCoursesMegaMenuData(),
  ]);

  const mobileNavProps: MobileNavProps = {
    navItems,
    coursesMegaMenu,
  };

  return (
    <header className="relative z-50 w-full border-b border-black/4 bg-white">
      <PromoTopBar />
      <nav className="container flex h-24 items-center justify-between gap-4 sm:h-28 sm:gap-6">
        <div className="flex min-w-0 items-center gap-3 lg:gap-4 xl:gap-8">
          <Link href="/" className="shrink-0">
            <Image
              src="/logo.png"
              alt="Empiric Management Solutions"
              width={2752}
              height={1536}
              sizes="(max-width: 640px) 275px, 300px"
              className="h-20 w-auto sm:h-19 min-[1024px]:max-[1120px]:h-10 xl:h-22"
              style={{ width: "auto" }}
              priority
            />
          </Link>

          <CoursesMegaMenu data={coursesMegaMenu} />
        </div>

        <div className="flex items-center gap-4 lg:gap-5 xl:gap-6">
          <HeaderNav navItems={navItems} />

          <HeaderContactLink className="hidden shrink-0 cursor-pointer rounded-full bg-secondary-700 px-6 py-2.5 font-heading text-sm font-bold text-white shadow-[0_4px_12px_rgba(234,78,26,0.28)] transition hover:brightness-105 xl:px-8 xl:text-base lg:inline-flex">
            Contact
          </HeaderContactLink>

          <MobileNav {...mobileNavProps} />
        </div>
      </nav>
    </header>
  );
}
