import type { InnerEventPageData } from "@/types/innerevent";
import InnerEventArticle from "./InnerEventArticle";
import InnerEventSidebar from "./InnerEventSidebar";

export default function InnerEventBodySection({ data }: { data: InnerEventPageData }) {
  return (
    <section className="bg-white py-8 sm:py-10 lg:py-12">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            <InnerEventArticle data={data.article} />
          </div>

          <InnerEventSidebar
            courseCta={data.courseCta}
            inquiryForm={data.inquiryForm}
            eventTitle={data.article.title}
            eventSlug={data.slug}
          />
        </div>
      </div>
    </section>
  );
}
