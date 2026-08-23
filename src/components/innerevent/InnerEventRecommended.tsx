import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import type { InnerEventRecommendedItem } from "@/types/innerevent";

type InnerEventRecommendedProps = {
  events: InnerEventRecommendedItem[];
};

export default function InnerEventRecommended({ events }: InnerEventRecommendedProps) {
  if (!events || events.length === 0) return null;

  return (
    <section className="bg-[#F8F9FB] py-12 sm:py-14 lg:py-16 border-t border-slate-200/60">
      <div className="container">
        <h2 className="font-heading text-2xl font-bold text-[#0A192F] sm:text-3xl">
          More Events &amp; Community Gatherings
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {events.map((event) => (
            <article
              key={event.id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-300 hover:shadow-md"
            >
              <Link
                href={event.href}
                className="group relative block aspect-16/10 cursor-pointer overflow-hidden"
              >
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#0B1B33] uppercase backdrop-blur-sm shadow-xs">
                  {event.category}
                </span>
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3 text-primary-600" />
                      {event.eventDate}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 max-w-35 truncate">
                      <MapPin className="size-3 text-primary-600" />
                      {event.location}
                    </span>
                  </div>

                  <Link href={event.href} className="cursor-pointer">
                    <h3 className="font-heading text-base sm:text-lg leading-snug font-bold text-[#0A192F] transition hover:text-primary-700">
                      {event.title}
                    </h3>
                  </Link>

                  <p className="line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-500">
                    {event.excerpt}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <Link
                    href={event.href}
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex justify-center sm:mt-10">
          <Link
            href="/events-gallery"
            className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary-700 px-6 py-3.5 text-center text-sm font-bold text-white transition hover:bg-primary-600 sm:px-8 sm:text-base shadow-sm"
          >
            Browse All Events
          </Link>
        </div>
      </div>
    </section>
  );
}
