"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import DownloadLeadModal from "@/components/shared/DownloadLeadModal";
import type { CoursePdfFile } from "@/types/courses";

export default function DownloadBrochureButton({
  label,
  className,
  resourceTitle,
  courseId,
  pdfs = [],
}: {
  label: string;
  className?: string;
  resourceTitle?: string;
  courseId?: string;
  pdfs?: CoursePdfFile[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <Download className="size-4.5" strokeWidth={2.2} />
        {label}
      </button>
      <DownloadLeadModal
        open={open}
        onClose={() => setOpen(false)}
        variant="brochure"
        resourceTitle={resourceTitle}
        courseId={courseId}
        courseTitle={resourceTitle}
        pdfs={pdfs}
      />
    </>
  );
}
