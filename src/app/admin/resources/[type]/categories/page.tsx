"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ReferenceBookCategoriesPage from "@/components/admin/ReferenceBookCategoriesPage";
import InterviewQuestionCategoriesPage from "@/components/admin/InterviewQuestionCategoriesPage";
import PracticeExamCategoriesPage from "@/components/admin/PracticeExamCategoriesPage";

const CATEGORY_TYPES = new Set(["reference-books", "interview-questions", "practice-exams"]);

/** Resource categories router — Reference Books, Interview Questions, Practice Exams. */
export default function AdminResourceCategoriesPage() {
  const params = useParams<{ type: string }>();
  const router = useRouter();

  useEffect(() => {
    if (!CATEGORY_TYPES.has(params.type)) {
      router.replace(`/admin/resources/${params.type}`);
    }
  }, [params.type, router]);

  if (params.type === "reference-books") return <ReferenceBookCategoriesPage />;
  if (params.type === "interview-questions") return <InterviewQuestionCategoriesPage />;
  if (params.type === "practice-exams") return <PracticeExamCategoriesPage />;
  return null;
}
