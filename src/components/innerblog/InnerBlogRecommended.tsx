import Image from "next/image";
import Link from "next/link";
import type { InnerBlogPageData } from "@/types/innerblog";

type InnerBlogRecommendedProps = {
  data: InnerBlogPageData["recommended"];
};

export default function InnerBlogRecommended({ data }: InnerBlogRecommendedProps) {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="container">
        <h2 className="font-heading text-2xl font-bold text-[#0A192F] sm:text-3xl">
          {data.title}
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {data.posts.map((post) => (
            <article
              key={post.id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
            >
              <Link
                href={post.href}
                className="group relative block aspect-16/10 cursor-pointer overflow-hidden"
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <p className="text-xs font-bold tracking-wide text-secondary-700 uppercase">
                  {post.category}
                </p>
                <Link href={post.href} className="cursor-pointer">
                  <h3 className="font-heading text-lg leading-snug font-bold text-[#0A192F] transition hover:text-primary-700">
                    {post.title}
                  </h3>
                </Link>
                <p className="line-clamp-3 text-sm leading-relaxed text-slate-500">{post.excerpt}</p>
                <p className="mt-auto pt-2 text-xs font-medium text-slate-400">{post.date}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex justify-center sm:mt-10">
          <Link
            href={data.browseHref}
            className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary-700 px-6 py-3.5 text-center text-sm font-bold text-white transition hover:bg-primary-500 sm:px-8 sm:text-base"
          >
            {data.browseLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
