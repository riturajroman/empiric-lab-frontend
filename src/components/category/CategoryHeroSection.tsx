import PageHeroSection from "@/components/page-hero/PageHeroSection";
import type { CategoryPageData } from "@/types/category";

/** Category listing hero — same UI as resources; only `data` differs. */
export default function CategoryHeroSection({ data }: { data: CategoryPageData }) {
  return <PageHeroSection data={data} />;
}
