import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, Eye, MapPin } from "lucide-react";
import type { EventListItem } from "@/types/events-gallery";

export default function EventCard({
  post,
  variant = "grid",
}: {
  post: EventListItem;
  variant?: "grid" | "list";
}) {
  if (variant === "list") {
    return (
      <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-slate-200/80 transition-all duration-300 hover:shadow-lg sm:flex-row">
        <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden sm:w-64 md:w-72 lg:w-80">
          <Image
            src={post.image}
            alt={post.imageAlt || post.title}
            fill
            sizes="(min-width: 640px) 320px, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#0B1B33] uppercase backdrop-blur-sm shadow-xs">
            {post.category}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5 text-primary-600" />
                {post.eventDate}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 max-w-45 truncate">
                <MapPin className="size-3.5 text-primary-600" />
                {post.location}
              </span>
            </div>

            <h3 className="font-heading text-lg font-bold text-[#0A192F] transition group-hover:text-primary-700 sm:text-xl">
              <Link href={post.href}>{post.title}</Link>
            </h3>

            <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
              {post.excerpt}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <Link
              href={post.href}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 transition group-hover:translate-x-0.5 hover:underline"
            >
              View Details <ArrowUpRight className="size-3.5" />
            </Link>
            {post.views ? (
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Eye className="size-3" /> {post.views}
              </span>
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-slate-200/80 transition-all duration-300 hover:shadow-lg">
      <div className="relative aspect-16/10 w-full overflow-hidden">
        <Image
          src={post.image}
          alt={post.imageAlt || post.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#0B1B33] uppercase backdrop-blur-sm shadow-xs">
          {post.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3.5 text-primary-600" />
              {post.eventDate}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 max-w-37.5 truncate">
              <MapPin className="size-3.5 text-primary-600" />
              {post.location}
            </span>
          </div>

          <h3 className="font-heading text-lg font-bold text-[#0A192F] transition group-hover:text-primary-700 leading-snug">
            <Link href={post.href}>{post.title}</Link>
          </h3>

          <p className="line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-600">
            {post.excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <Link
            href={post.href}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 transition group-hover:translate-x-0.5 hover:underline"
          >
            View Details <ArrowUpRight className="size-3.5" />
          </Link>
          {post.views ? (
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Eye className="size-3" /> {post.views}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
