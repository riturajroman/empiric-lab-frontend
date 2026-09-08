"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { DpdpConsentCheckbox } from "@/components/forms/DpdpConsentCheckbox";
import PlacementCourseSelect from "@/components/placements/PlacementCourseSelect";
import { ApiRequestError } from "@/lib/api";
import { submitPlacementApplication } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";

const MAX_FILE_MB = 15;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const inputClass =
  "h-11 w-full rounded-md border border-[#D2D5DA] bg-white px-3.5 font-mono text-sm text-[#121826] outline-none transition placeholder:text-[#9AA3B2] focus:border-[#00438E]";

function isAllowedResume(file: File) {
  if (ALLOWED_RESUME_TYPES.includes(file.type)) return true;
  const name = file.name.toLowerCase();
  return name.endsWith(".pdf") || name.endsWith(".doc") || name.endsWith(".docx");
}

export default function PlacementProfileForm() {
  const toast = useToast();
  const pathname = usePathname();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [applyingFor, setApplyingFor] = useState("");
  const [courseId, setCourseId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    if (!name.trim() || !email.trim() || !applyingFor || !file) {
      setStatus("error");
      setStatusMessage("Please fill in all required fields and upload your profile.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("error");
      setStatusMessage("Enter a valid email address.");
      return;
    }
    if (!isAllowedResume(file)) {
      setStatus("error");
      setStatusMessage("Please upload a PDF, DOC, or DOCX file.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStatus("error");
      setStatusMessage(`Max. file size is ${MAX_FILE_MB} MB.`);
      return;
    }
    if (!agreed) {
      setConsentError(true);
      return;
    }

    setStatus("submitting");
    setStatusMessage("");
    try {
      await submitPlacementApplication({
        name: name.trim(),
        email: email.trim(),
        applyingFor,
        courseId: courseId || undefined,
        file,
        page: pathname,
      });
      setStatus("success");
      setStatusMessage("Thanks — we’ve received your profile and will be in touch shortly.");
      toast.success("Profile submitted.");
      setName("");
      setEmail("");
      setApplyingFor("");
      setCourseId("");
      setFile(null);
      setAgreed(false);
      setConsentError(false);
      const input = document.getElementById("placement-resume") as HTMLInputElement | null;
      if (input) input.value = "";
    } catch (err) {
      const msg = err instanceof ApiRequestError ? err.message : "Could not submit your profile. Please try again.";
      setStatus("error");
      setStatusMessage(msg);
      toast.error(msg);
    }
  }

  return (
    <section className="bg-[#F8F5F2] py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div id="upload-profile" className="mx-auto max-w-3xl scroll-mt-28">
          <h2 className="font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[32px] lg:text-[36px]">
            Upload your profile
          </h2>

          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-md border border-[#D8DEE6] bg-[#F7F8FA] p-5 sm:p-7 lg:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[#0B1B33]">
                  Name <span className="text-[#E11D48]">*</span>
                </span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[#0B1B33]">
                  Email <span className="text-[#E11D48]">*</span>
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email id"
                  className={inputClass}
                />
              </label>
            </div>

            <div className="mt-5">
              <span className="mb-1.5 block text-sm font-medium text-[#0B1B33]">
                Applying for <span className="text-[#E11D48]">*</span>
              </span>
              <PlacementCourseSelect
                value={applyingFor}
                disabled={status === "submitting"}
                onChange={(role) => {
                  setApplyingFor(role);
                }}
              />
            </div>

            <div className="mt-5">
              <span className="mb-1.5 block text-sm font-medium text-[#0B1B33]">
                Upload your Profile <span className="text-[#E11D48]">*</span>
              </span>
              <input
                id="placement-resume"
                type="file"
                name="file"
                required
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="block w-full max-w-xl font-mono text-sm text-[#334155] file:mr-3 file:h-9 file:cursor-pointer file:rounded-sm file:border file:border-[#C5CCD6] file:bg-[#EEF0F3] file:px-3 file:font-mono file:text-sm file:text-[#1E293B]"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <p className="mt-2 font-mono text-xs text-[#64748B]">
                Max. file size: {MAX_FILE_MB} MB. PDF, DOC, or DOCX.
              </p>
            </div>

            <div className="mt-5">
              <DpdpConsentCheckbox
                checked={agreed}
                onChange={(checked) => {
                  setAgreed(checked);
                  if (checked) setConsentError(false);
                }}
                hasError={consentError}
                variant="default"
              />
            </div>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-7 inline-flex h-11 min-w-35 cursor-pointer items-center justify-center rounded-md bg-[#00438E] px-8 font-mono text-[15px] font-semibold text-white transition hover:bg-[#003674] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === "submitting" ? "Submitting…" : "Submit"}
            </button>

            {statusMessage ? (
              <p className={`mt-4 text-sm ${status === "error" ? "text-red-600" : "text-green-700"}`}>
                {statusMessage}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
