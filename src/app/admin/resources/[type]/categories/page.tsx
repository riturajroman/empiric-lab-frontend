"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import EbookCategoriesPage from "@/components/admin/EbookCategoriesPage";
import FreeToolCategoriesPage from "@/components/admin/FreeToolCategoriesPage";
import ReferenceBookCategoriesPage from "@/components/admin/ReferenceBookCategoriesPage";
import InterviewQuestionCategoriesPage from "@/components/admin/InterviewQuestionCategoriesPage";
import PracticeExamCategoriesPage from "@/components/admin/PracticeExamCategoriesPage";
import PodcastCategoriesPage from "@/components/admin/PodcastCategoriesPage";

const CATEGORY_TYPES = new Set(["free-ebooks", "reference-books", "free-tools-and-techniques", "interview-questions", "practice-exams", "podcasts"]);

/** Resource categories router — Free E-Books, Reference Books, Free Tools & Techniques, Interview Questions, Practice Exams, Podcasts. */
export default function AdminResourceCategoriesPage() {
  const params = useParams<{ type: string }>();
  const router = useRouter();

  useEffect(() => {
    if (!CATEGORY_TYPES.has(params.type)) {
      router.replace(`/admin/resources/${params.type}`);
    }
  }, [params.type, router]);

  if (params.type === "free-ebooks") return <EbookCategoriesPage />;
  if (params.type === "reference-books") return <ReferenceBookCategoriesPage />;
  if (params.type === "free-tools-and-techniques") return <FreeToolCategoriesPage />;
  if (params.type === "interview-questions") return <InterviewQuestionCategoriesPage />;
  if (params.type === "practice-exams") return <PracticeExamCategoriesPage />;
  if (params.type === "podcasts") return <PodcastCategoriesPage />;
  return null;
}
