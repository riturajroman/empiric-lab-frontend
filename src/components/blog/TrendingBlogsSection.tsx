import Breadcrumbs from "@/components/ui/Breadcrumbs";
import FeaturedBlogCard from "./FeaturedBlogCard";
import type { BlogBreadcrumb, FeaturedBlog } from "@/types/blog";

type TrendingBlogsSectionProps = {
  breadcrumbs: BlogBreadcrumb[];
  title: string;
  subtitle: string;
  featured: FeaturedBlog;
};

export default function TrendingBlogsSection({
  breadcrumbs,
  title,
  subtitle,
  featured,
}: TrendingBlogsSectionProps) {
  return (
    <section className="bg-[#F8F9FB] pt-8 pb-12 sm:pt-10 sm:pb-16">
      <div className="container flex flex-col gap-8 sm:gap-10">
        <div className="flex flex-col gap-4">
          <Breadcrumbs items={breadcrumbs} />
          <div className="max-w-3xl">
            <h1 className="font-heading text-3xl font-bold text-[#0A192F] sm:text-4xl lg:text-[42px]">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">{subtitle}</p>
          </div>
        </div>

        <FeaturedBlogCard post={featured} />
      </div>
    </section>
  );
}
