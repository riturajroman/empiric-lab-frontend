import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Tag } from "lucide-react";
import type { InnerEventArticleData } from "@/types/innerevent";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import InnerBlogShareLinks from "@/components/innerblog/InnerBlogShareLinks";

export default function InnerEventArticle({ data }: { data: InnerEventArticleData }) {
  return (
    <article className="min-w-0">
      {/* Event Metadata Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-y-3 border-b border-slate-200 pb-4 text-sm text-slate-500">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {data.categorySlug ? (
            <Link
              href={`/events-gallery?category=${data.categorySlug}`}
              className="inline-flex items-center gap-1 font-semibold text-primary-700 hover:underline"
            >
              <Tag className="size-3.5" />
              {data.category}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-[#0A192F]">
              <Tag className="size-3.5" />
              {data.category}
            </span>
          )}

          <span className="hidden text-slate-300 sm:inline" aria-hidden>
            |
          </span>

          <span className="inline-flex items-center gap-1 text-slate-600">
            <Calendar className="size-3.5 text-primary-600" />
            {data.eventDate}
          </span>

          <span className="hidden text-slate-300 sm:inline" aria-hidden>
            |
          </span>

          <span className="inline-flex items-center gap-1 text-slate-600">
            <MapPin className="size-3.5 text-primary-600" />
            {data.location}
          </span>
        </div>

        <div>
          <InnerBlogShareLinks title={data.title} shareCount={data.shareCount} />
        </div>
      </div>

      {/* Featured Image */}
      <div className="relative mt-5 aspect-video overflow-hidden rounded-xl sm:rounded-2xl">
        {data.featuredImage ? (
          <Image
            src={data.featuredImage}
            alt={data.featuredImageAlt || data.title}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 65vw, 100vw"
            priority
          />
        ) : null}
      </div>

      {/* Rich Story & Recap Content */}
      {data.contentHtml ? (
        <CmsRichHtml
          html={data.contentHtml}
          className="mt-6 text-[15px] leading-[1.75] text-slate-600 sm:text-base sm:leading-[1.8]"
        />
      ) : (
        <p className="mt-6 text-[15px] leading-relaxed text-slate-500">
          Details and highlights for this event are coming soon.
        </p>
      )}
    </article>
  );
}
