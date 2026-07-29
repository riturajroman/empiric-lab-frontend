import Image from "next/image";
import Link from "next/link";
import type { InnerBlogArticleData } from "@/types/innerblog";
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
        <div
          className={[
            "mt-6 max-w-none text-[15px] leading-[1.75] text-slate-600 sm:text-base sm:leading-[1.8]",
            "[&_h2]:font-heading [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#0A192F] sm:[&_h2]:text-[22px]",
            "[&_h3]:font-heading [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#0A192F]",
            "[&_p]:my-3",
            "[&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-5",
            "[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-5",
            "[&_li]:my-1.5 [&_li]:leading-relaxed",
            "[&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-primary-700 [&_blockquote]:pl-4 [&_blockquote]:italic",
            "[&_a]:font-bold [&_a]:text-primary-700 [&_a]:underline",
            "[&_img]:my-5 [&_img]:w-full [&_img]:rounded-xl",
            "[&_table]:my-5 [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-lg",
            "[&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_th]:text-[#0A192F]",
            "[&_td]:border [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
            "[&_.brand-tag]:font-bold [&_.brand-tag]:text-primary-700",
            "[&_span[data-brand-tag]]:font-bold [&_span[data-brand-tag]]:text-primary-700",
          ].join(" ")}
          dangerouslySetInnerHTML={{ __html: data.contentHtml }}
        />
      ) : (
        <p className="mt-6 text-[15px] leading-relaxed text-slate-500">This article&apos;s content is coming soon.</p>
      )}
    </article>
  );
}
