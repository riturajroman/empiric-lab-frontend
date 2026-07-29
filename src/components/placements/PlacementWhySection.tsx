import ResourceWhyGrid from "@/components/resources/ResourceWhyGrid";
import type { PlacementsListingData } from "@/types/placements";

export default function PlacementWhySection({
  data,
}: {
  data: PlacementsListingData["why"];
}) {
  return (
    <ResourceWhyGrid
      eyebrow={data.eyebrow}
      heading={data.heading}
      subtext={data.subtext}
      items={data.items}
      tone="muted"
      columns={3}
    />
  );
}
