import { apiPost } from "@/lib/api";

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
  turnstileToken?: string;
};

/** POST /api/v1/leads — the single generic entry point for all 8 lead-capture forms. */
export function submitLead(input: SubmitLeadInput) {
  return apiPost<{ id: string }>("/leads", input);
}

/** POST /api/v1/resources/webinars/:id/register — also writes a WEBINAR_REGISTRATION lead server-side. */
export function registerForWebinar(
  webinarId: string,
  input: { name: string; email: string; phone?: string; turnstileToken?: string },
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
    turnstileToken?: string;
  },
) {
  return apiPost<{ id: string }>(`/resources/meetups/${meetupId}/register`, input);
}
