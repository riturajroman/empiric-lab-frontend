import Image from "next/image";
import { getClientLogos } from "@/data/home";

export default async function ClientLogosSection() {
  const logos = await getClientLogos();

  return (
    <section className="bg-white py-10 sm:py-12">
      <div className="container">
        <div className="grid grid-cols-2 items-center justify-items-center gap-x-8 gap-y-8 sm:grid-cols-4 sm:gap-x-12">
          {logos.map((logo) => (
            <div key={logo.id} className="relative h-12 w-full max-w-[160px] sm:h-16 sm:max-w-[200px]">
              <Image
                src={logo.src}
                alt={logo.name}
                fill
                sizes="200px"
                className="object-contain grayscale-0"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
