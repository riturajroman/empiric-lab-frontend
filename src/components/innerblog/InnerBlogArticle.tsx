import Image from "next/image";
import Link from "next/link";
import type { InnerBlogArticleData } from "@/types/innerblog";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import InnerBlogShareLinks from "./InnerBlogShareLinks";

export default function InnerBlogArticle({ data }: { data: InnerBlogArticleData }) {
  return (
    <article className="min-w-0">
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200 pb-4 text-sm text-slate-500">
        <p className="inline-flex flex-wrap items-center gap-x-1">
          <span>by</span>
          {data.authorHref ? (
            <Link
              href={data.authorHref}
              className="cursor-pointer font-semibold text-primary-700 underline-offset-2 hover:underline"
            >
              {data.authorName}
            </Link>
          ) : (
            <span className="font-semibold text-[#0A192F]">{data.authorName}</span>
          )}
        </p>
        <span className="hidden text-slate-300 sm:inline" aria-hidden>
          |
        </span>
        <span>{data.publishedLabel}</span>
        <span className="hidden text-slate-300 sm:inline" aria-hidden>
          |
        </span>
        <span>{data.readTime}</span>
        <span className="hidden text-slate-300 sm:inline" aria-hidden>
          |
        </span>
        <InnerBlogShareLinks title={data.title} shareCount={data.shareCount} />
      </div>

      <div className="relative mt-5 aspect-video overflow-hidden rounded-xl sm:rounded-2xl">
        {data.featuredImage ? (
          <Image
            src={data.featuredImage}
            alt={data.featuredImageAlt}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 65vw, 100vw"
            priority
          />
        ) : null}
      </div>

      {data.contentHtml ? (
        <CmsRichHtml
          html={data.contentHtml}
          className="mt-6 text-[15px] leading-[1.75] text-slate-600 sm:text-base sm:leading-[1.8]"
        />
      ) : (
        <p className="mt-6 text-[15px] leading-relaxed text-slate-500">This article&apos;s content is coming soon.</p>
      )}
    </article>
  );
}
