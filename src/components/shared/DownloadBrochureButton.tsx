"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import DownloadLeadModal from "@/components/shared/DownloadLeadModal";

export default function DownloadBrochureButton({
  label,
  className,
  resourceTitle,
}: {
  label: string;
  className?: string;
  resourceTitle?: string;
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
      />
    </>
  );
}
