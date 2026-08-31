"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MeetupsPageSettings from "@/components/admin/MeetupsPageSettings";
import PlacementsPageSettings from "@/components/admin/PlacementsPageSettings";
import EbooksPageSettings from "@/components/admin/EbooksPageSettings";
import FreeToolsPageSettings from "@/components/admin/FreeToolsPageSettings";
import ReferenceBooksPageSettings from "@/components/admin/ReferenceBooksPageSettings";
import WebinarsPageSettings from "@/components/admin/WebinarsPageSettings";
import InterviewQuestionsPageSettings from "@/components/admin/InterviewQuestionsPageSettings";
import PracticeExamsPageSettings from "@/components/admin/PracticeExamsPageSettings";
import PodcastsPageSettings from "@/components/admin/PodcastsPageSettings";

const PAGE_SETTINGS_TYPES = new Set([
  "free-ebooks",
  "reference-books",
  "free-tools-and-techniques",
  "placements",
  "meetups",
  "webinars",
  "interview-questions",
  "practice-exams",
  "podcasts",
]);

/** Resource page-settings router — Free E-Books, Reference Books, Free Tools & Techniques, Placements, Meetups, Webinars, Interview Questions, Practice Exams, Podcasts. */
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
  if (params.type === "free-ebooks") return <EbooksPageSettings />;
  if (params.type === "reference-books") return <ReferenceBooksPageSettings />;
  if (params.type === "free-tools-and-techniques") return <FreeToolsPageSettings />;
  if (params.type === "webinars") return <WebinarsPageSettings />;
  if (params.type === "interview-questions") return <InterviewQuestionsPageSettings />;
  if (params.type === "practice-exams") return <PracticeExamsPageSettings />;
  if (params.type === "podcasts") return <PodcastsPageSettings />;
  return null;
}
