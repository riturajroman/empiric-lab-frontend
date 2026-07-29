"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import DownloadCurriculumModal from "@/components/shared/DownloadCurriculumModal";

export default function DownloadCurriculumButton({
  label,
  courseTitle,
  className,
  showIcon = true,
}: {
  label: string;
  courseTitle: string;
  className?: string;
  showIcon?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={(e) => { e.stopPropagation(); setOpen(true); }} className={className}>
        {showIcon ? <Download className="size-4" strokeWidth={2.2} /> : null}
        {label}
      </button>
      <DownloadCurriculumModal
        open={open}
        onClose={() => setOpen(false)}
        courseTitle={courseTitle}
      />
    </>
  );
}
