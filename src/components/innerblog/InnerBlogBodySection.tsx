import type { InnerBlogPageData } from "@/types/innerblog";
import InnerBlogArticle from "./InnerBlogArticle";
import InnerBlogAuthorBio from "./InnerBlogAuthorBio";
import InnerBlogMembershipCta from "./InnerBlogMembershipCta";
import InnerBlogSidebar from "./InnerBlogSidebar";

export default function InnerBlogBodySection({ data }: { data: InnerBlogPageData }) {
  return (
    <>
      <section className="bg-white py-8 sm:py-10 lg:py-12">
        <div className="container">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="min-w-0">
              <InnerBlogArticle data={data.article} />
              <InnerBlogAuthorBio author={data.author} />
            </div>

            <InnerBlogSidebar
              courseCta={data.courseCta}
              inquiryForm={data.inquiryForm}
              blogTitle={data.article.title}
              blogSlug={data.slug}
            />
          </div>
        </div>
      </section>

      <InnerBlogMembershipCta data={data.membershipCta} />
    </>
  );
}
