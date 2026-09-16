import { apiPost, apiPostForm } from "@/lib/api";

/** Mirrors backend/prisma/schema.prisma LeadSource enum (minus AUTH_OTP_REQUEST, which isn't a form). */
export type LeadSource =
  | "COURSE_INQUIRY"
  | "CONTACT"
  | "BLOG_QUERY"
  | "NEWSLETTER"
  | "WEBINAR_REGISTRATION"
  | "INTERVIEW_ADVISOR"
  | "MEETUP_REGISTRATION"
  | "BROCHURE_DOWNLOAD"
  | "CORPORATE_TRAINING"
  | "CONSULTING_WORKSHOP";

export type SubmitLeadInput = {
  source: LeadSource;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  payload?: Record<string, unknown>;
};

/** POST /api/v1/leads — the single generic entry point for all 8 lead-capture forms. */
export function submitLead(input: SubmitLeadInput) {
  return apiPost<{ id: string }>("/leads", input);
}

/** POST /api/v1/resources/webinars/:id/register — also writes a WEBINAR_REGISTRATION lead server-side. */
export function registerForWebinar(
  webinarId: string,
  input: { name: string; email: string; phone?: string },
) {
  return apiPost<{ id: string }>(`/resources/webinars/${webinarId}/register`, input);
}

/** POST /api/v1/resources/meetups/:id/register — also writes a MEETUP_REGISTRATION lead server-side. */
export function registerForMeetup(
  meetupId: string,
  input: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    jobTitle?: string;
  },
) {
  return apiPost<{ id: string }>(`/resources/meetups/${meetupId}/register`, input);
}

/** POST /api/v1/leads/placement — multipart resume upload for /resources/placements. */
export function submitPlacementApplication(input: {
  name: string;
  email: string;
  applyingFor: string;
  courseId?: string;
  file: File;
  page?: string;
}) {
  const form = new FormData();
  form.append("name", input.name);
  form.append("email", input.email);
  form.append("applyingFor", input.applyingFor);
  form.append("file", input.file);
  if (input.courseId) form.append("courseId", input.courseId);
  if (input.page) form.append("page", input.page);
  return apiPostForm<{ id: string }>("/leads/placement", form);
}

/** POST /api/v1/leads/career — multipart profile upload for /careers. */
export function submitCareerApplication(input: {
  name: string;
  phone: string;
  email: string;
  roleType: "TRAINER" | "OTHER";
  areaOfInterest?: string;
  certification?: string;
  certifications?: string[];
  applyingFor?: string;
  aspirations?: string;
  file: File;
  page?: string;
}) {
  const form = new FormData();
  form.append("name", input.name);
  form.append("phone", input.phone);
  form.append("email", input.email);
  form.append("roleType", input.roleType);
  if (input.areaOfInterest) form.append("areaOfInterest", input.areaOfInterest);
  if (input.certification) form.append("certification", input.certification);
  if (input.certifications && Array.isArray(input.certifications)) {
    input.certifications.forEach((c) => form.append("certifications[]", c));
  }
  if (input.applyingFor) form.append("applyingFor", input.applyingFor);
  if (input.aspirations) form.append("aspirations", input.aspirations);
  form.append("file", input.file);
  if (input.page) form.append("page", input.page);
  return apiPostForm<{ id: string }>("/leads/career", form);
}
