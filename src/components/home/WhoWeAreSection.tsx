import Image from "next/image";
import Button from "@/components/ui/Button";
import SectionBadge from "@/components/ui/SectionBadge";
import { getWhoWeAreData } from "@/data/home";

function CheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0 text-white">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8.5 12.5L10.5 14.5L15.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function WhoWeAreSection() {
  const data = await getWhoWeAreData();

  return (
    <section className="relative overflow-hidden bg-primary-700 py-16 sm:py-20">
      <div className="absolute inset-0">
        <Image src="/images/whoweare/bg.jpg" alt="" fill className="object-cover" />
        <div className="absolute inset-0 bg-primary-700/90" />
      </div>

      <div className="container relative grid items-center gap-12 lg:grid-cols-2">
        <div className="relative mx-auto aspect-498/496 w-full max-w-[420px] lg:order-1">
          <div className="absolute top-0 right-[10%] h-[70%] w-[44%] overflow-hidden rounded-tl-[80px] rounded-br-[80px] border-4 border-white bg-[#fafafa] shadow-lg">
            <Image src={data.images.primary} alt="Instructor holding books and a coffee cup" fill className="object-cover" />
          </div>
          <div className="absolute bottom-0 left-0 h-[70%] w-[44%] overflow-hidden rounded-tl-[80px] rounded-br-[80px] bg-[#fafafa] shadow-lg">
            <Image src={data.images.secondary} alt="Instructor thinking while holding notebooks" fill className="object-cover" />
          </div>

          <div className="absolute top-[10%] left-0 flex items-center gap-3 rounded-full border border-black/20 bg-white py-3 pr-5 pl-3 shadow-sm">
            <span className="flex size-[60px] items-center justify-center rounded-full bg-[#f5f2ff]">
              <Image src={data.perks[0].icon} alt="" width={24} height={24} />
            </span>
            <span className="text-left leading-tight text-[#141219]">
              <span className="block font-bold">{data.perks[0].title}</span>
              <span className="block">{data.perks[0].subtitle}</span>
            </span>
          </div>

          <div className="absolute bottom-[8%] right-0 flex items-center gap-3 rounded-full border border-black/20 bg-white py-3 pr-5 pl-3 shadow-sm">
            <span className="flex size-[60px] items-center justify-center rounded-full bg-[#f5f2ff]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M4 6.5V17.5L10 14V19L20 12.5L10 6V11L4 6.5Z" fill="#7C5DFA" />
              </svg>
            </span>
            <span className="text-left leading-tight text-[#141219]">
              <span className="block font-bold">{data.perks[1].title}</span>
              <span className="block">{data.perks[1].subtitle}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-6 text-white lg:order-2">
          <SectionBadge variant="solid">{data.eyebrow}</SectionBadge>

          <div className="flex flex-col gap-4">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">{data.heading}</h2>
            <p className="text-lg leading-8 tracking-[-0.36px] text-white/90">{data.description}</p>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-8">
            {data.features.map((feature) => (
              <li key={feature.id} className="flex items-center gap-2 text-lg">
                <CheckIcon />
                {feature.label}
              </li>
            ))}
          </ul>

          <Button href={data.ctaHref}>{data.ctaLabel}</Button>
        </div>
      </div>
    </section>
  );
}
