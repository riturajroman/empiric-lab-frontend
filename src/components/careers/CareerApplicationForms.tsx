"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { DpdpConsentCheckbox } from "@/components/forms/DpdpConsentCheckbox";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError, apiGet } from "@/lib/api";
import { submitCareerApplication } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import SectionBadge from "@/components/ui/SectionBadge";

const TRAINER_AREAS = [
  "Scrum",
  "DevOps",
  "SAFe",
  "Kanban",
  "Product Owner",
  "AI",
  "Others",
];

const TRAINER_CERTIFICATION_OPTIONS = [
  "SAFe Practice Consultant (SPC)",
  "Advanced SPC (ASPC)",
  "Accredited Kanban Trainer (AKT)",
  "IC Agile Authorized Instructor",
  "PMI PMP Authorized Instructor",
  "PMI ACP Authorized Instructor",
  "PMI DA Authorized Instructor",
  "Other PMI Authorized Instructor",
  "Certified Scrum Trainer (CST)",
  "Professional Scrum Trainer (PST)",
  "Authorized AI Trainer",
  "Cyber Security Authorized Trainer",
  "Others (Please Specify)",
] as const;

const OTHER_ROLES = [
  "Business Development Manager",
  "Executive Assistant",
  "Digital Marketing",
];

const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function isAllowedResume(file: File) {
  if (ALLOWED_RESUME_TYPES.includes(file.type)) return true;
  const name = file.name.toLowerCase();
  return (
    name.endsWith(".pdf") || name.endsWith(".doc") || name.endsWith(".docx")
  );
}

export default function CareerApplicationForms() {
  const toast = useToast();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<"TRAINER" | "OTHER">("TRAINER");

  // Dynamic categories for Area of Interest & Certification dropdowns
  const [categories, setCategories] = useState<string[]>(TRAINER_AREAS);

  useEffect(() => {
    let active = true;
    apiGet<Array<{ id: string; name: string }>>("/categories")
      .then((items) => {
        if (!active || !Array.isArray(items) || items.length === 0) return;
        const validNames = items
          .map((c) => (typeof c?.name === "string" ? c.name.trim() : ""))
          .filter((name) => Boolean(name) && name.toLowerCase() !== "others");
        const uniqueNames = Array.from(new Set(validNames));
        if (uniqueNames.length > 0) {
          setCategories([...uniqueNames, "Others"]);
        }
      })
      .catch(() => {
        // Retain TRAINER_AREAS fallback on failure
      });
    return () => {
      active = false;
    };
  }, []);

  // Country Dial Code Hooks for both forms
  const trainerCountry = useCountryDialCodes("IN");
  const otherCountry = useCountryDialCodes("IN");

  // Form 1: Trainer State
  const [trainerName, setTrainerName] = useState("");
  const [trainerPhone, setTrainerPhone] = useState("");
  const [trainerEmail, setTrainerEmail] = useState("");
  const [trainerArea, setTrainerArea] = useState("");
  const [trainerCertifications, setTrainerCertifications] = useState<string[]>(
    [],
  );
  const [trainerCertificationCustom, setTrainerCertificationCustom] =
    useState("");
  const [isCertDropdownOpen, setIsCertDropdownOpen] = useState(false);
  const certDropdownRef = useRef<HTMLDivElement>(null);
  const [trainerAspirations, setTrainerAspirations] = useState("");
  const [trainerFile, setTrainerFile] = useState<File | null>(null);
  const [trainerStatus, setTrainerStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [trainerError, setTrainerError] = useState("");
  const [trainerAgreed, setTrainerAgreed] = useState(false);
  const [trainerConsentError, setTrainerConsentError] = useState(false);
  const trainerFileInputRef = useRef<HTMLInputElement>(null);

  // Close certification dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        certDropdownRef.current &&
        !certDropdownRef.current.contains(event.target as Node)
      ) {
        setIsCertDropdownOpen(false);
      }
    }
    if (isCertDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isCertDropdownOpen]);

  function handleToggleCertification(option: string) {
    setTrainerCertifications((prev) => {
      if (prev.includes(option)) {
        if (option === "Others (Please Specify)") {
          setTrainerCertificationCustom("");
        }
        return prev.filter((item) => item !== option);
      }
      return [...prev, option];
    });
  }

  function handleRemoveCertification(option: string) {
    setTrainerCertifications((prev) => prev.filter((item) => item !== option));
    if (option === "Others (Please Specify)") {
      setTrainerCertificationCustom("");
    }
  }

  // Form 2: Other Roles State
  const [otherName, setOtherName] = useState("");
  const [otherPhone, setOtherPhone] = useState("");
  const [otherEmail, setOtherEmail] = useState("");
  const [otherRole, setOtherRole] = useState("");
  const [otherAspirations, setOtherAspirations] = useState("");
  const [otherFile, setOtherFile] = useState<File | null>(null);
  const [otherStatus, setOtherStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [otherError, setOtherError] = useState("");
  const [otherAgreed, setOtherAgreed] = useState(false);
  const [otherConsentError, setOtherConsentError] = useState(false);
  const otherFileInputRef = useRef<HTMLInputElement>(null);

  // Listen for tab switch events dispatched from Hero or other CTAs
  useEffect(() => {
    function handleSelectTab(e: Event) {
      const customEvent = e as CustomEvent<"TRAINER" | "OTHER">;
      if (customEvent.detail === "TRAINER" || customEvent.detail === "OTHER") {
        setActiveTab(customEvent.detail);
      }
    }
    window.addEventListener("select-career-tab", handleSelectTab);
    return () => {
      window.removeEventListener("select-career-tab", handleSelectTab);
    };
  }, []);

  // Handler for Trainer Form
  async function handleTrainerSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (trainerStatus === "submitting") return;

    if (
      !trainerName.trim() ||
      !trainerPhone.trim() ||
      !trainerEmail.trim() ||
      !trainerArea ||
      trainerCertifications.length === 0 ||
      (trainerCertifications.includes("Others (Please Specify)") &&
        !trainerCertificationCustom.trim()) ||
      !trainerFile
    ) {
      setTrainerStatus("error");
      if (trainerCertifications.length === 0) {
        setTrainerError("Please select at least one certification.");
      } else if (
        trainerCertifications.includes("Others (Please Specify)") &&
        !trainerCertificationCustom.trim()
      ) {
        setTrainerError("Please specify your other certification name.");
      } else {
        setTrainerError(
          "Please fill in all required fields (*) and upload your profile.",
        );
      }
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trainerEmail.trim())) {
      setTrainerStatus("error");
      setTrainerError("Please enter a valid email address.");
      return;
    }
    if (!isAllowedResume(trainerFile)) {
      setTrainerStatus("error");
      setTrainerError("Please upload a PDF, DOC, or DOCX profile document.");
      return;
    }
    if (!trainerAgreed) {
      setTrainerConsentError(true);
      return;
    }

    setTrainerStatus("submitting");
    setTrainerError("");

    try {
      const phoneNational = trainerPhone.trim().replace(/^\+/, "");
      const fullPhone = `${trainerCountry.dialCode}${phoneNational}`;

      const effectiveCertifications = trainerCertifications.map((item) => {
        if (item === "Others (Please Specify)") {
          const custom = trainerCertificationCustom.trim();
          return custom ? `Others (${custom})` : "Others";
        }
        return item;
      });
      const effectiveCertification = effectiveCertifications.join(", ");

      await submitCareerApplication({
        name: trainerName.trim(),
        phone: fullPhone,
        email: trainerEmail.trim(),
        roleType: "TRAINER",
        areaOfInterest: trainerArea,
        certification: effectiveCertification,
        certifications: effectiveCertifications,
        aspirations: trainerAspirations.trim() || undefined,
        file: trainerFile,
        page: pathname || "/careers",
      });

      setTrainerStatus("success");
      toast.success("Trainer application submitted successfully.");
      setTrainerAgreed(false);
      setTrainerConsentError(false);
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Could not submit your application. Please try again.";
      setTrainerStatus("error");
      setTrainerError(msg);
      toast.error(msg);
    }
  }

  // Handler for Other Roles Form
  async function handleOtherSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (otherStatus === "submitting") return;

    if (
      !otherName.trim() ||
      !otherPhone.trim() ||
      !otherEmail.trim() ||
      !otherRole ||
      !otherFile
    ) {
      setOtherStatus("error");
      setOtherError(
        "Please fill in all required fields (*) and upload your profile.",
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(otherEmail.trim())) {
      setOtherStatus("error");
      setOtherError("Please enter a valid email address.");
      return;
    }
    if (!isAllowedResume(otherFile)) {
      setOtherStatus("error");
      setOtherError("Please upload a PDF, DOC, or DOCX profile document.");
      return;
    }
    if (!otherAgreed) {
      setOtherConsentError(true);
      return;
    }

    setOtherStatus("submitting");
    setOtherError("");

    try {
      const phoneNational = otherPhone.trim().replace(/^\+/, "");
      const fullPhone = `${otherCountry.dialCode}${phoneNational}`;

      await submitCareerApplication({
        name: otherName.trim(),
        phone: fullPhone,
        email: otherEmail.trim(),
        roleType: "OTHER",
        applyingFor: otherRole,
        aspirations: otherAspirations.trim() || undefined,
        file: otherFile,
        page: pathname || "/careers",
      });

      setOtherStatus("success");
      toast.success("Application submitted successfully.");
      setOtherAgreed(false);
      setOtherConsentError(false);
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Could not submit your application. Please try again.";
      setOtherStatus("error");
      setOtherError(msg);
      toast.error(msg);
    }
  }

  function resetTrainerForm() {
    setTrainerName("");
    setTrainerPhone("");
    setTrainerEmail("");
    setTrainerArea("");
    setTrainerCertifications([]);
    setTrainerCertificationCustom("");
    setIsCertDropdownOpen(false);
    setTrainerAspirations("");
    setTrainerFile(null);
    setTrainerStatus("idle");
    setTrainerError("");
    setTrainerAgreed(false);
    setTrainerConsentError(false);
    if (trainerFileInputRef.current) trainerFileInputRef.current.value = "";
  }

  function resetOtherForm() {
    setOtherName("");
    setOtherPhone("");
    setOtherEmail("");
    setOtherRole("");
    setOtherAspirations("");
    setOtherFile(null);
    setOtherStatus("idle");
    setOtherError("");
    setOtherAgreed(false);
    setOtherConsentError(false);
    if (otherFileInputRef.current) otherFileInputRef.current.value = "";
  }

  return (
    <section
      id="application-forms"
      className="scroll-mt-14 bg-[#F8F9FB] py-10 sm:py-14 lg:py-16"
    >
      <div className="container max-w-4xl">
        {/* Section Header & Tab Switcher */}
        <div className="text-center">
          <SectionBadge
            variant="outline"
            className="border-secondary-700/30 bg-white text-secondary-700"
          >
            Career Applications
          </SectionBadge>
          <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-4xl">
            Join the <span className="text-secondary-700">Empiric Team</span>
          </h2>

          {/* Interactive Tab Switcher with cursor-pointer */}
          <div className="mt-6 inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab("TRAINER")}
              className={`cursor-pointer flex items-center gap-2 rounded-full px-5 py-2 font-heading text-xs sm:text-sm font-bold transition-all ${
                activeTab === "TRAINER"
                  ? "bg-secondary-700 text-white shadow-md shadow-secondary-700/25"
                  : "text-slate-600 hover:text-secondary-700"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
              <span>Apply as Trainer</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("OTHER")}
              className={`cursor-pointer flex items-center gap-2 rounded-full px-5 py-2 font-heading text-xs sm:text-sm font-bold transition-all ${
                activeTab === "OTHER"
                  ? "bg-primary-700 text-white shadow-md shadow-primary-700/25"
                  : "text-slate-600 hover:text-primary-700"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              <span>Other Roles</span>
            </button>
          </div>
        </div>

        {/* Compact Form Card */}
        <div className="mt-6 mx-auto max-w-2xl">
          {/* TAB 1: Trainer Form */}
          {activeTab === "TRAINER" && (
            <div
              id="trainer-form"
              className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-lg transition-all"
            >
              <div className="border-b border-slate-100 pb-3 text-center sm:text-left">
                <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0B1B33]">
                  Apply for On-boarding as a Trainer
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Deliver high-impact TBR and NLP-based Agile learning programs.
                </p>
              </div>

              {trainerStatus === "success" ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-6 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h4 className="mt-3 font-heading text-lg font-bold text-emerald-950">
                    Application Submitted!
                  </h4>
                  <p className="mx-auto mt-1 max-w-md text-xs text-emerald-800 leading-relaxed">
                    We have sent a confirmation email to{" "}
                    <strong className="font-semibold">{trainerEmail}</strong>.
                    Our faculty team will review your profile and reach out
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={resetTrainerForm}
                    className="cursor-pointer mt-4 inline-flex items-center justify-center rounded-full bg-emerald-700 px-5 py-2 font-heading text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800"
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleTrainerSubmit}
                  className="mt-4 space-y-3 sm:space-y-3.5"
                >
                  {trainerStatus === "error" && trainerError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-start gap-2">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        className="shrink-0 mt-0.5"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{trainerError}</span>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Name */}
                    <input
                      type="text"
                      name="name"
                      required
                      value={trainerName}
                      onChange={(e) => setTrainerName(e.target.value)}
                      placeholder="Enter your name *"
                      className="h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0B1B33] outline-none transition placeholder:text-slate-400 focus:border-secondary-700 focus:bg-white focus:ring-1 focus:ring-secondary-700/20"
                    />

                    {/* Contact Number with Country Code */}
                    <div className="flex h-10.5 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 transition focus-within:border-secondary-700 focus-within:bg-white focus-within:ring-1 focus-within:ring-secondary-700/20 sm:px-3">
                      <CountryCodeSelect
                        countries={trainerCountry.countries}
                        selectedCode={trainerCountry.selectedCountry}
                        loading={trainerCountry.loading}
                        onSelect={trainerCountry.setSelectedCountry}
                      />
                      <span
                        className="h-5 w-px shrink-0 bg-slate-200"
                        aria-hidden
                      />
                      <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        required
                        pattern="[0-9]{7,15}"
                        minLength={7}
                        maxLength={15}
                        value={trainerPhone}
                        onChange={(e) =>
                          setTrainerPhone(
                            e.target.value.replace(/\D/g, "").slice(0, 15),
                          )
                        }
                        placeholder="Enter your phone number"
                        className="min-w-0 flex-1 bg-transparent text-sm text-[#0B1B33] outline-none placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Email */}
                    <input
                      type="email"
                      name="email"
                      required
                      value={trainerEmail}
                      onChange={(e) => setTrainerEmail(e.target.value)}
                      placeholder="Enter your email id *"
                      className="h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0B1B33] outline-none transition placeholder:text-slate-400 focus:border-secondary-700 focus:bg-white focus:ring-1 focus:ring-secondary-700/20"
                    />

                    {/* Area of Interest */}
                    <select
                      required
                      value={trainerArea}
                      onChange={(e) => setTrainerArea(e.target.value)}
                      className={`cursor-pointer h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm outline-none transition focus:border-secondary-700 focus:bg-white focus:ring-1 focus:ring-secondary-700/20 ${
                        !trainerArea ? "text-slate-400" : "text-[#0B1B33]"
                      }`}
                    >
                      <option value="" disabled>
                        Your Area of Interest *
                      </option>
                      {categories.map((area) => (
                        <option
                          key={area}
                          value={area}
                          className="text-[#0B1B33]"
                        >
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Certification (Required Multi-select) */}
                  <div className="space-y-2">
                    <div ref={certDropdownRef} className="relative">
                      <div
                        onClick={() => setIsCertDropdownOpen((prev) => !prev)}
                        className={`cursor-pointer min-h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 p-2 transition flex items-center justify-between gap-2 ${
                          isCertDropdownOpen
                            ? "border-secondary-700 bg-white ring-1 ring-secondary-700/20"
                            : "hover:border-slate-300"
                        }`}
                        role="button"
                        tabIndex={0}
                        aria-haspopup="listbox"
                        aria-expanded={isCertDropdownOpen}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setIsCertDropdownOpen((prev) => !prev);
                          } else if (e.key === "Escape") {
                            setIsCertDropdownOpen(false);
                          }
                        }}
                      >
                        <div className="flex flex-1 flex-wrap items-center gap-1.5 min-w-0">
                          {trainerCertifications.length === 0 ? (
                            <span className="px-1.5 text-sm text-slate-400 select-none">
                              Select Certification(s) *
                            </span>
                          ) : (
                            trainerCertifications.map((cert) => (
                              <span
                                key={cert}
                                className="inline-flex items-center gap-1 rounded-md bg-secondary-700/10 px-2 py-0.5 text-xs font-semibold text-secondary-800"
                              >
                                <span className="line-clamp-1">{cert}</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveCertification(cert);
                                  }}
                                  className="cursor-pointer rounded p-0.5 text-secondary-600 hover:bg-secondary-700/20 hover:text-secondary-900 transition"
                                  aria-label={`Remove ${cert}`}
                                >
                                  <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                  </svg>
                                </button>
                              </span>
                            ))
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {trainerCertifications.length > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setTrainerCertifications([]);
                                setTrainerCertificationCustom("");
                              }}
                              className="cursor-pointer text-xs font-medium text-slate-400 hover:text-rose-600 px-1 py-0.5 transition"
                              title="Clear all certifications"
                            >
                              Clear
                            </button>
                          )}
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={`text-slate-400 transition-transform duration-200 ${
                              isCertDropdownOpen
                                ? "rotate-180 text-secondary-700"
                                : ""
                            }`}
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </div>
                      </div>

                      {/* Dropdown Menu */}
                      {isCertDropdownOpen && (
                        <div
                          className="absolute top-full left-0 right-0 z-40 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                          role="listbox"
                        >
                          <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            <span>Available Certifications</span>
                            <span>
                              {trainerCertifications.length} selected
                            </span>
                          </div>
                          <div className="mt-1 space-y-0.5">
                            {TRAINER_CERTIFICATION_OPTIONS.map((option) => {
                              const isSelected =
                                trainerCertifications.includes(option);
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  onClick={() =>
                                    handleToggleCertification(option)
                                  }
                                  className={`cursor-pointer flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-xs sm:text-sm transition ${
                                    isSelected
                                      ? "bg-secondary-700/10 font-medium text-secondary-900"
                                      : "text-[#0B1B33] hover:bg-slate-50"
                                  }`}
                                  role="option"
                                  aria-selected={isSelected}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <div
                                      className={`flex size-4 shrink-0 items-center justify-center rounded border transition ${
                                        isSelected
                                          ? "border-secondary-700 bg-secondary-700 text-white"
                                          : "border-slate-300 bg-white"
                                      }`}
                                    >
                                      {isSelected && (
                                        <svg
                                          width="11"
                                          height="11"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="3.5"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        >
                                          <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                      )}
                                    </div>
                                    <span>{option}</span>
                                  </div>
                                  {isSelected && (
                                    <span className="text-[11px] font-bold text-secondary-700 shrink-0">
                                      Selected
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Custom certification input when 'Others (Please Specify)' is chosen */}
                    {trainerCertifications.includes(
                      "Others (Please Specify)",
                    ) && (
                      <div className="pt-1">
                        <input
                          type="text"
                          required
                          value={trainerCertificationCustom}
                          onChange={(e) =>
                            setTrainerCertificationCustom(e.target.value)
                          }
                          placeholder="Please specify your other certification(s) *"
                          className="h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0B1B33] outline-none transition placeholder:text-slate-400 focus:border-secondary-700 focus:bg-white focus:ring-1 focus:ring-secondary-700/20"
                        />
                      </div>
                    )}
                  </div>

                  {/* Aspirations & Expectations */}
                  <textarea
                    rows={3}
                    value={trainerAspirations}
                    onChange={(e) => setTrainerAspirations(e.target.value)}
                    placeholder="Mention Your Aspirations and Expectations"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-sm text-[#0B1B33] outline-none transition placeholder:text-slate-400 focus:border-secondary-700 focus:bg-white focus:ring-1 focus:ring-secondary-700/20"
                  />

                  {/* Upload Profile (Seamless & Compact) */}
                  <div className="relative cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-3.5 text-center transition hover:border-secondary-700 hover:bg-secondary-700/5">
                    <input
                      ref={trainerFileInputRef}
                      type="file"
                      id="trainer-file-input"
                      required
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setTrainerFile(f);
                      }}
                      className="cursor-pointer absolute inset-0 opacity-0"
                    />
                    <div className="flex items-center justify-center gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary-700/10 text-secondary-700">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="17 8 12 3 7 8" />
                          <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                      </div>
                      <div className="text-left">
                        {trainerFile ? (
                          <div>
                            <p className="text-xs font-bold text-[#0B1B33] line-clamp-1">
                              {trainerFile.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {(trainerFile.size / (1024 * 1024)).toFixed(2)} MB
                              • Click to change
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-xs font-bold text-[#0B1B33]">
                              Upload Your Profile *{" "}
                              <span className="text-secondary-700 font-normal underline">
                                (PDF, DOC, DOCX)
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Max file size: 1 GB
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <DpdpConsentCheckbox
                    checked={trainerAgreed}
                    onChange={(checked) => {
                      setTrainerAgreed(checked);
                      if (checked) setTrainerConsentError(false);
                    }}
                    hasError={trainerConsentError}
                    variant="compact"
                  />

                  {/* Submit Button */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={trainerStatus === "submitting"}
                      className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-secondary-700 py-3 font-heading text-sm font-bold text-white shadow-md shadow-secondary-700/25 transition duration-300 hover:bg-[#d84313] hover:shadow-lg active:scale-[0.99] disabled:opacity-70"
                    >
                      {trainerStatus === "submitting" ? (
                        <>
                          <svg
                            className="size-4 animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Application</span>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: Other Roles Form */}
          {activeTab === "OTHER" && (
            <div
              id="other-roles-form"
              className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-lg transition-all"
            >
              <div className="border-b border-slate-100 pb-3 text-center sm:text-left">
                <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0B1B33]">
                  Upload Your Profile for Other Roles
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Explore positions across business development, marketing,
                  product, and AI.
                </p>
              </div>

              {otherStatus === "success" ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-6 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h4 className="mt-3 font-heading text-lg font-bold text-emerald-950">
                    Profile Submitted!
                  </h4>
                  <p className="mx-auto mt-1 max-w-md text-xs text-emerald-800 leading-relaxed">
                    We have sent a confirmation email to{" "}
                    <strong className="font-semibold">{otherEmail}</strong>. Our
                    talent team will review your application and reach out
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={resetOtherForm}
                    className="cursor-pointer mt-4 inline-flex items-center justify-center rounded-full bg-emerald-700 px-5 py-2 font-heading text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800"
                  >
                    Submit Another Profile
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleOtherSubmit}
                  className="mt-4 space-y-3 sm:space-y-3.5"
                >
                  {otherStatus === "error" && otherError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-start gap-2">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        className="shrink-0 mt-0.5"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{otherError}</span>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Name */}
                    <input
                      type="text"
                      name="name"
                      required
                      value={otherName}
                      onChange={(e) => setOtherName(e.target.value)}
                      placeholder="Enter your name *"
                      className="h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0B1B33] outline-none transition placeholder:text-slate-400 focus:border-primary-700 focus:bg-white focus:ring-1 focus:ring-primary-700/20"
                    />

                    {/* Contact Number with Country Code */}
                    <div className="flex h-10.5 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 transition focus-within:border-primary-700 focus-within:bg-white focus-within:ring-1 focus-within:ring-primary-700/20 sm:px-3">
                      <CountryCodeSelect
                        countries={otherCountry.countries}
                        selectedCode={otherCountry.selectedCountry}
                        loading={otherCountry.loading}
                        onSelect={otherCountry.setSelectedCountry}
                      />
                      <span
                        className="h-5 w-px shrink-0 bg-slate-200"
                        aria-hidden
                      />
                      <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        required
                        pattern="[0-9]{7,15}"
                        minLength={7}
                        maxLength={15}
                        value={otherPhone}
                        onChange={(e) =>
                          setOtherPhone(
                            e.target.value.replace(/\D/g, "").slice(0, 15),
                          )
                        }
                        placeholder="Enter your phone number"
                        className="min-w-0 flex-1 bg-transparent text-sm text-[#0B1B33] outline-none placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Email */}
                    <input
                      type="email"
                      name="email"
                      required
                      value={otherEmail}
                      onChange={(e) => setOtherEmail(e.target.value)}
                      placeholder="Enter your email id *"
                      className="h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0B1B33] outline-none transition placeholder:text-slate-400 focus:border-primary-700 focus:bg-white focus:ring-1 focus:ring-primary-700/20"
                    />

                    {/* Applying For */}
                    <select
                      required
                      value={otherRole}
                      onChange={(e) => setOtherRole(e.target.value)}
                      className={`cursor-pointer h-10.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm outline-none transition focus:border-primary-700 focus:bg-white focus:ring-1 focus:ring-primary-700/20 ${
                        !otherRole ? "text-slate-400" : "text-[#0B1B33]"
                      }`}
                    >
                      <option value="" disabled>
                        Applying For *
                      </option>
                      {OTHER_ROLES.map((role) => (
                        <option
                          key={role}
                          value={role}
                          className="text-[#0B1B33]"
                        >
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Aspirations & Expectations */}
                  <textarea
                    rows={3}
                    value={otherAspirations}
                    onChange={(e) => setOtherAspirations(e.target.value)}
                    placeholder="Mention Your Aspirations and Expectations"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-sm text-[#0B1B33] outline-none transition placeholder:text-slate-400 focus:border-primary-700 focus:bg-white focus:ring-1 focus:ring-primary-700/20"
                  />

                  {/* Upload Profile (Seamless & Compact) */}
                  <div className="relative cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-3.5 text-center transition hover:border-primary-700 hover:bg-primary-700/5">
                    <input
                      ref={otherFileInputRef}
                      type="file"
                      id="other-file-input"
                      required
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setOtherFile(f);
                      }}
                      className="cursor-pointer absolute inset-0 opacity-0"
                    />
                    <div className="flex items-center justify-center gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-700/10 text-primary-700">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="17 8 12 3 7 8" />
                          <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                      </div>
                      <div className="text-left">
                        {otherFile ? (
                          <div>
                            <p className="text-xs font-bold text-[#0B1B33] line-clamp-1">
                              {otherFile.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {(otherFile.size / (1024 * 1024)).toFixed(2)} MB •
                              Click to change
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-xs font-bold text-[#0B1B33]">
                              Upload Your Profile *{" "}
                              <span className="text-primary-700 font-normal underline">
                                (PDF, DOC, DOCX)
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Max file size: 1 GB
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <DpdpConsentCheckbox
                    checked={otherAgreed}
                    onChange={(checked) => {
                      setOtherAgreed(checked);
                      if (checked) setOtherConsentError(false);
                    }}
                    hasError={otherConsentError}
                    variant="compact"
                  />

                  {/* Submit Button */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={otherStatus === "submitting"}
                      className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-700 py-3 font-heading text-sm font-bold text-white shadow-md shadow-primary-700/25 transition duration-300 hover:bg-primary-800 hover:shadow-lg active:scale-[0.99] disabled:opacity-70"
                    >
                      {otherStatus === "submitting" ? (
                        <>
                          <svg
                            className="size-4 animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Profile</span>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
