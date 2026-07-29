"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MeetupsPageSettings from "@/components/admin/MeetupsPageSettings";
import PlacementsPageSettings from "@/components/admin/PlacementsPageSettings";
import ReferenceBooksPageSettings from "@/components/admin/ReferenceBooksPageSettings";

const PAGE_SETTINGS_TYPES = new Set(["reference-books", "placements", "meetups"]);

/** Resource page-settings router — Reference Books, Placements, Meetups. */
export default function AdminResourcePageSettings() {
  const params = useParams<{ type: string }>();
  const router = useRouter();

  useEffect(() => {
    if (!PAGE_SETTINGS_TYPES.has(params.type)) {
      router.replace(`/admin/resources/${params.type}`);
    }
  }, [params.type, router]);

  if (params.type === "meetups") return <MeetupsPageSettings />;
  if (params.type === "placements") return <PlacementsPageSettings />;
  if (params.type === "reference-books") return <ReferenceBooksPageSettings />;
  return null;
}
