import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, Eye, MapPin } from "lucide-react";
import type { FeaturedEvent } from "@/types/events-gallery";

export default function FeaturedEventCard({ post }: { post: FeaturedEvent }) {
  return (
    <article className="grid overflow-hidden rounded-2xl bg-[#051C33] shadow-[0_12px_40px_rgba(5,28,51,0.18)] lg:grid-cols-2">
      <div className="relative aspect-16/11 min-h-64 w-full lg:aspect-auto lg:min-h-110">
        {post.image ? (
          <Image
            src={post.image}
            alt={post.imageAlt || post.title}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>

      <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold tracking-wider text-white uppercase ring-1 ring-white/25 backdrop-blur-sm shadow-xs">
              {post.category}
            </span>

            {post.views ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                <Eye className="size-3.5" strokeWidth={2} />
                {post.views}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-2xl leading-tight font-bold text-white sm:text-[28px] lg:text-[32px]">
              {post.title}
            </h3>
            <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              {post.excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white/80 border-t border-white/10 pt-4">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4 text-primary-400" />
              {post.eventDate}
            </span>
            <span className="text-white/30">•</span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-primary-400" />
              {post.location}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href={post.href}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-secondary-700 px-5 py-3 text-sm font-bold text-white transition hover:brightness-110 shadow-md"
          >
            {post.ctaLabel}
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/20">
              <ArrowUpRight className="size-3.5" strokeWidth={2.5} />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
