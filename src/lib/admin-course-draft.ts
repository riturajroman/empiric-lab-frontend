import type { AdminCourse } from "@/lib/admin-api";

export type CourseEditorDraft = {
  courseId: string;
  version: number | null;
  updatedAt: number;
  item: Partial<AdminCourse>;
};

function draftKey(courseId: string) {
  return `el_admin_course_draft_${courseId}`;
}

export function readCourseDraft(courseId: string): CourseEditorDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(draftKey(courseId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CourseEditorDraft;
    if (!parsed || parsed.courseId !== courseId || !parsed.item || typeof parsed.updatedAt !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeCourseDraft(courseId: string, item: Partial<AdminCourse>, version: number | null) {
  if (typeof window === "undefined") return;
  const draft: CourseEditorDraft = {
    courseId,
    version,
    updatedAt: Date.now(),
    item,
  };
  try {
    window.localStorage.setItem(draftKey(courseId), JSON.stringify(draft));
  } catch {
    // Quota / private mode — ignore; session keepalive still protects saves.
  }
}

export function clearCourseDraft(courseId: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(draftKey(courseId));
}
