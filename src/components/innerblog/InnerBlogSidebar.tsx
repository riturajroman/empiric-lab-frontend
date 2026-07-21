import CourseInquiryForm from "@/components/courses/CourseInquiryForm";
import type { CourseInquiryFormData } from "@/types/courses";
import type { InnerBlogAuthor } from "@/types/innerblog";
import InnerBlogAuthorSnippet from "./InnerBlogAuthorSnippet";

type InnerBlogSidebarProps = {
  author: InnerBlogAuthor;
  inquiryForm: CourseInquiryFormData;
};

export default function InnerBlogSidebar({ author, inquiryForm }: InnerBlogSidebarProps) {
  return (
    <aside className="flex w-full flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
      <InnerBlogAuthorSnippet author={author} />
      <CourseInquiryForm data={inquiryForm} />
    </aside>
  );
}
