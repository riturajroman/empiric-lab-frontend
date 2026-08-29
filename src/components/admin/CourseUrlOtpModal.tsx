"use client";

import { useState } from "react";
import { Lock, ShieldAlert, KeyRound, CheckCircle2, ArrowRight, RefreshCw, X, AlertTriangle } from "lucide-react";
import { Button, Input, Field } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { adminCourses } from "@/lib/admin-api";

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface CourseUrlOtpModalProps {
  open: boolean;
  courseId: string;
  courseTitle: string;
  currentSlug: string;
  categorySlug: string;
  categoryId?: string;
  onClose: () => void;
  onSuccess: (newSlug: string, updatedCourse?: import("@/lib/admin-api").AdminCourse) => void;
}

export function CourseUrlOtpModal(props: CourseUrlOtpModalProps) {
  if (!props.open) return null;
  return <CourseUrlOtpModalDialog {...props} />;
}

function CourseUrlOtpModalDialog({
  courseId,
  courseTitle,
  currentSlug,
  categorySlug,
  categoryId,
  onClose,
  onSuccess,
}: CourseUrlOtpModalProps) {
  const toast = useToast();
  const [step, setStep] = useState<"input" | "otp">("input");
  const [targetSlug, setTargetSlug] = useState(currentSlug);
  const [otpCode, setOtpCode] = useState("");
  const [emailMasked, setEmailMasked] = useState("");
  const [requestingOtp, setRequestingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const formattedTargetSlug = toSlug(targetSlug);
  const isSlugUnchanged = formattedTargetSlug === currentSlug;
  const isValidSlug = formattedTargetSlug.length >= 2;

  async function handleRequestOtp() {
    if (isSlugUnchanged) {
      toast.error("Please enter a new URL slug different from the current one.");
      return;
    }
    if (!isValidSlug) {
      toast.error("Slug must be at least 2 characters long.");
      return;
    }

    setRequestingOtp(true);
    try {
      const res = await adminCourses.requestSlugChangeOtp(courseId, {
        newSlug: formattedTargetSlug,
        categoryId,
      });
      setEmailMasked(res.emailMasked || "admin email");
      setStep("otp");
      toast.success(`Verification code sent to ${res.emailMasked}`);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to send verification code."));
    } finally {
      setRequestingOtp(false);
    }
  }

  async function handleVerifyOtp() {
    if (!otpCode.trim() || otpCode.trim().length < 4) {
      toast.error("Please enter the 6-digit OTP code.");
      return;
    }

    setVerifyingOtp(true);
    try {
      const res = await adminCourses.verifySlugChangeOtp(courseId, {
        newSlug: formattedTargetSlug,
        otp: otpCode.trim(),
      });
      toast.success("Course URL updated and verified successfully!");
      onSuccess(formattedTargetSlug, res.course);
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, "Invalid or expired verification code."));
    } finally {
      setVerifyingOtp(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
        >
          <X className="size-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 border border-amber-500/20">
            {step === "input" ? (
              <Lock className="size-5" />
            ) : (
              <KeyRound className="size-5 text-primary-700" />
            )}
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              {step === "input" ? "Course URL Management" : "Verify URL Change OTP"}
            </h2>
            <p className="text-xs text-slate-500">
              {step === "input"
                ? `Course: "${courseTitle}"`
                : `Enter the 6-digit code sent to ${emailMasked}`}
            </p>
          </div>
        </div>

        {/* STEP 1: INPUT NEW SLUG */}
        {step === "input" && (
          <div className="mt-6 space-y-5">
            {/* Warning Alert */}
            <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 border border-amber-200/80 text-amber-900 text-xs leading-relaxed">
              <AlertTriangle className="size-4 shrink-0 text-amber-700 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900">SEO &amp; Link Protection Notice</p>
                <p className="mt-0.5 text-amber-800">
                  Changing this URL alters the public route on the website. An automatic permanent redirect will be created, but external shared links and bookmarks may be impacted.
                </p>
              </div>
            </div>

            {/* Current URL Path */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Current Public URL:
              </p>
              <p className="mt-1 font-mono text-xs font-semibold text-rose-700 break-all bg-white p-2 rounded-lg border border-slate-200">
                /{categorySlug}/{currentSlug}
              </p>
            </div>

            {/* Target Slug Input */}
            <Field label="New Course Slug" required hint="Lowercase letters, numbers, and hyphens only.">
              <Input
                value={targetSlug}
                onChange={(e) => setTargetSlug(toSlug(e.target.value))}
                placeholder="e.g. certified-ai-professional-caip-certification-training"
                className="font-mono text-sm font-bold"
              />
            </Field>

            {/* New URL Preview */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Target New Public URL:
              </p>
              <p className="mt-1 font-mono text-xs font-bold text-emerald-700 break-all bg-white p-2 rounded-lg border border-emerald-200">
                /{categorySlug}/{formattedTargetSlug || "..."}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleRequestOtp}
                loading={requestingOtp}
                disabled={isSlugUnchanged || !isValidSlug}
                className="flex items-center gap-2"
              >
                <span>Send Verification Code</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === "otp" && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-blue-50 p-4 border border-blue-200/80 text-blue-900 text-xs leading-relaxed flex items-start gap-3">
              <ShieldAlert className="size-4 shrink-0 text-blue-700 mt-0.5" />
              <div>
                <p className="font-bold text-blue-900">Verification Code Sent</p>
                <p className="mt-0.5 text-blue-800">
                  Please check <strong className="font-semibold text-blue-950">{emailMasked}</strong> for your 6-digit OTP passcode. It will expire in 10 minutes.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center">
              <span className="text-xs text-slate-500 font-medium">Changing Course URL To:</span>
              <p className="mt-0.5 font-mono text-xs font-bold text-emerald-700 break-all">
                /{categorySlug}/{formattedTargetSlug}
              </p>
            </div>

            <Field label="6-Digit OTP Code" required>
              <Input
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                maxLength={6}
                autoFocus
                className="text-center font-mono text-2xl font-extrabold tracking-widest text-slate-900"
              />
            </Field>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <button
                type="button"
                onClick={() => setStep("input")}
                className="text-slate-600 hover:text-slate-900 font-semibold underline cursor-pointer"
              >
                &larr; Change slug
              </button>

              <button
                type="button"
                onClick={handleRequestOtp}
                disabled={requestingOtp}
                className="inline-flex items-center gap-1 font-semibold text-primary-700 hover:text-primary-800 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`size-3.5 ${requestingOtp ? "animate-spin" : ""}`} />
                Resend Code
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleVerifyOtp}
                loading={verifyingOtp}
                disabled={otpCode.length < 6}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <CheckCircle2 className="size-4" />
                <span>Verify &amp; Confirm URL</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
