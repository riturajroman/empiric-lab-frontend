import Image from "next/image";
import type { ReactNode } from "react";
import HashScrollLink from "@/components/ui/HashScrollLink";
import type { FooterLink } from "@/types/home";

type FooterLinkColumnProps = {
  heading: string;
  links: FooterLink[];
  extraItem?: ReactNode;
  /** Learning-path columns use uppercase headings */
  uppercaseHeading?: boolean;
};

function Chevron() {
  return (
    <Image
      src="/images/footer/icon-chevron.svg"
      alt=""
      width={16}
      height={16}
      className="mt-0.5 size-4 shrink-0"
    />
  );
}

export default function FooterLinkColumn({
  heading,
  links,
  extraItem,
  uppercaseHeading = false,
}: FooterLinkColumnProps) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <h3
        className={`border-b border-[#131822]/80 pb-2 font-semibold text-black ${
          uppercaseHeading ? "text-sm tracking-wide uppercase sm:text-base" : "text-base"
        }`}
      >
        {heading}
      </h3>
      <ul className="flex flex-col gap-2.5 sm:gap-3">
        {links.map((link) => (
          <li key={link.id}>
            <HashScrollLink
              href={link.href}
              className="flex items-start gap-1 text-sm text-black transition-colors hover:text-secondary-700"
            >
              <Chevron />
              <span>{link.label}</span>
            </HashScrollLink>
          </li>
        ))}
        {extraItem && (
          <li className="flex items-start gap-1">
            <Chevron />
            {extraItem}
          </li>
        )}
      </ul>
    </div>
  );
}
