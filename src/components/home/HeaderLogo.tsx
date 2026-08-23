"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function HeaderLogo() {
  const pathname = usePathname();

  function handleClick() {
    if (pathname === "/" && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
    }
  }

  return (
    <Link href="/" onClick={handleClick} className="shrink-0">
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
  );
}
