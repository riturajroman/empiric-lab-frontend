import ResourceWhyGrid from "@/components/resources/ResourceWhyGrid";
import type { MeetupsListingData } from "@/types/meetups";

export function MeetupsWhySection({
  data,
}: {
  data: MeetupsListingData["why"];
}) {
  return (
    <ResourceWhyGrid
      eyebrow={data.eyebrow}
      heading={data.heading}
      subtext={data.subtext}
      items={data.items}
      tone="muted"
      columns={4}
    />
  );
}
