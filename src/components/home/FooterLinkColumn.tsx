import Link from "next/link";
import type { FooterLink } from "@/types/home";

export default function FooterLinkColumn({ heading, links }: { heading: string; links: FooterLink[] }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="border-b border-black/80 pb-2 font-semibold text-black">{heading}</h3>
      <ul className="flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.id}>
            <Link
              href={link.href}
              className="flex items-start gap-1 text-sm text-black underline decoration-from-font underline-offset-2 hover:text-secondary-700"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="mt-0.5 shrink-0">
                <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
