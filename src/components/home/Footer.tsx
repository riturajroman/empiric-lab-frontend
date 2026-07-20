import Image from "next/image";
import { getFooterData } from "@/data/home";
import FooterLinkColumn from "./FooterLinkColumn";

export default async function Footer() {
  const data = await getFooterData();

  return (
    <footer className="relative overflow-hidden">
      {/* Desk photo + strong overlay so black text stays readable */}
      <div className="relative">
        <div className="absolute inset-0">
          <Image
            src="/images/footer/bg1.png"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority={false}
            loading="eager"
          />
          <div className="absolute inset-0 bg-white/90" />
        </div>

        {/* Branding + nav */}
        <div className="container relative z-1 py-12 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,280px)_repeat(3,minmax(0,1fr))_auto] lg:gap-8 xl:gap-10">
            <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
              <div className="relative h-[88px] w-[132px] sm:h-[99px] sm:w-[149px]">
                <Image
                  src="/images/footer/logo.png"
                  alt="Empiric Management Solutions"
                  fill
                  sizes="149px"
                  className="object-contain object-left"
                />
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-black">{data.description}</p>
              <div className="flex flex-col gap-2.5 pt-1">
                <a
                  href={`tel:${data.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-3 font-bold text-black transition hover:text-secondary-700"
                >
                  <Image src="/images/footer/icon-phone.svg" alt="" width={18} height={18} />
                  {data.phone}
                </a>
                <a
                  href={`mailto:${data.email}`}
                  className="flex items-center gap-3 font-bold text-black transition hover:text-secondary-700"
                >
                  <Image src="/images/footer/icon-mail.svg" alt="" width={20} height={16} />
                  {data.email}
                </a>
              </div>
            </div>

            {data.linkGroups.map((group) => (
              <FooterLinkColumn key={group.id} heading={group.heading} links={group.links} />
            ))}

            <div className="flex flex-col gap-3 sm:gap-4">
              <h3 className="border-b border-[#131822]/80 pb-2 text-base font-semibold text-black">
                Connect
              </h3>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {data.socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    aria-label={social.label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-10 items-center justify-center rounded-xl bg-[#E7E8E9] transition hover:bg-secondary-300/40 sm:size-11"
                  >
                    <Image
                      src={social.icon}
                      alt=""
                      width={24}
                      height={24}
                      className="size-5 object-contain sm:size-6"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Certifications & courses */}
        <div className="relative z-1 border-t border-[#9D9EA7]/60">
          <div className="container py-10 sm:py-12 lg:py-14">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
              <div>
                <p className="text-xs font-medium tracking-[1.2px] text-black uppercase">
                  Explore Every Learning Path
                </p>
                <h3 className="mt-1 font-heading text-2xl font-bold text-black sm:text-[28px]">
                  All Certifications &amp; Courses
                </h3>
              </div>
              <span className="inline-flex w-fit shrink-0 items-center rounded-xl border border-primary-700 bg-[#5995E7] px-4 py-1.5 text-sm font-bold text-white">
                {data.activeProgramsLabel}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 sm:mt-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-6 xl:gap-8">
              {data.learningPaths.map((group) => (
                <FooterLinkColumn
                  key={group.id}
                  heading={group.heading}
                  links={group.links}
                  uppercaseHeading
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Payment logos — pixel strip from footer.jpg */}
      <div className="relative bg-white">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-2 sm:px-8 lg:px-12 xl:px-16">
          <Image
            src="/images/footer/payment-methods.png"
            alt="Accepted payment methods: Amex, Apple Pay, Google Pay, Diners Club, Mastercard, Discover, Visa, Shop Pay"
            width={1340}
            height={90}
            className="h-auto w-full"
            priority={false}
          />
        </div>
      </div>
    </footer>
  );
}
