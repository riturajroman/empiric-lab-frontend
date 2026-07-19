import Image from "next/image";
import Link from "next/link";
import { getFooterData } from "@/data/home";
import FooterLinkColumn from "./FooterLinkColumn";

export default async function Footer() {
  const data = await getFooterData();

  return (
    <footer className="relative overflow-hidden bg-[#f8f6f2]">
      <div className="absolute inset-0">
        <Image src="/images/footer/bg.png" alt="" fill className="object-cover opacity-20" />
        <div className="absolute inset-0 bg-white/85" />
      </div>

      <div className="container relative py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[280px_1fr_1fr_1fr_auto]">
          <div className="flex flex-col gap-4">
            <div className="relative h-[99px] w-[149px]">
              <Image src="/images/footer/logo.png" alt="Empiric Management Solutions" fill className="object-contain object-left" />
            </div>
            <p className="text-sm text-black">{data.description}</p>
            <div className="flex flex-col gap-2 pt-2">
              <div className="flex items-center gap-3">
                <Image src="/images/footer/icon-phone.svg" alt="" width={18} height={18} />
                <span className="font-bold text-black">{data.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Image src="/images/footer/icon-mail.svg" alt="" width={20} height={16} />
                <span className="font-bold text-black">{data.email}</span>
              </div>
            </div>
          </div>

          {data.linkGroups.map((group) => (
            <FooterLinkColumn key={group.id} heading={group.heading} links={group.links} />
          ))}

          <div className="flex flex-col gap-4">
            <h3 className="font-semibold text-black">Connect</h3>
            <div className="grid grid-cols-3 gap-2">
              {data.socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  aria-label={social.label}
                  className="flex size-10 items-center justify-center rounded-xl bg-[#e7e8e9] transition hover:bg-secondary-700/20"
                >
                  <Image src={social.icon} alt="" width={24} height={24} className="size-5 object-contain sm:size-6" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-[#9d9ea7]">
        <div className="container py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[1.2px] text-black uppercase">
                Explore Every Learning Path
              </p>
              <h3 className="mt-1 text-2xl font-bold text-black">All Certifications &amp; Courses</h3>
            </div>
            <span className="rounded-xl border border-primary-700 bg-[#5995e7] px-4 py-1.5 text-sm font-bold text-white">
              {data.activeProgramsLabel}
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
            {data.learningPaths.map((group) => (
              <div key={group.id} className="flex flex-col gap-4">
                <h4 className="border-b border-[#131822] pb-2 text-base text-black">{group.heading}</h4>
                <ul className="flex flex-col gap-3">
                  {group.links.map((link) => (
                    <li key={link.id}>
                      <Link
                        href={link.href}
                        className="flex items-start gap-1 text-sm text-black hover:text-secondary-700"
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
            ))}
          </div>
        </div>
      </div>

      <div className="relative border-t border-black/10 bg-white py-10">
        <div className="container flex flex-wrap items-center justify-center gap-8 sm:justify-between">
          {data.paymentMethods.map((method) => (
            <div key={method.id} className="relative h-12 w-20 shrink-0">
              <Image src={method.logo} alt={method.name} fill className="object-contain" />
            </div>
          ))}
        </div>
      </div>

      <div className="relative bg-primary-700 py-4">
        <div className="container flex flex-col items-center justify-between gap-3 text-sm text-white sm:flex-row">
          <a href={`mailto:${data.copyrightContacts.email}`} className="flex items-center gap-2 font-bold hover:opacity-80">
            <Image src="/images/footer/icon-mail.svg" alt="" width={20} height={16} className="brightness-0 invert" />
            {data.copyrightContacts.email}
          </a>
          <a href={`tel:${data.copyrightContacts.phone}`} className="flex items-center gap-2 font-bold hover:opacity-80">
            <Image src="/images/footer/icon-phone.svg" alt="" width={18} height={18} className="brightness-0 invert" />
            {data.copyrightContacts.phone}
          </a>
          <Link
            href={data.copyrightContacts.queryHref}
            className="flex items-center gap-2 rounded-full brand-gradient px-5 py-2 font-bold"
          >
            <Image src="/images/footer/icon-query.svg" alt="" width={18} height={18} className="brightness-0 invert" />
            {data.copyrightContacts.queryLabel}
          </Link>
        </div>
      </div>
    </footer>
  );
}
