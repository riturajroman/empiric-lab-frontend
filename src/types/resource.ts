import type { PageHeroData } from "@/types/page-hero";

export type ResourceMeta = {
  id: string;
  slug: string;
  label: string;
  description: string;
};

export type ResourcePageData = PageHeroData & {
  resource: ResourceMeta;
};
