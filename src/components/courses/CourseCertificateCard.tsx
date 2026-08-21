import Image from "next/image";
import type { CourseCertificateSidebarData } from "@/types/courses";

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.88a1.66 1.66 0 0 0-1.66 1.66 1.66 1.66 0 0 0 1.66 1.66 1.66 1.66 0 0 0 1.66-1.66 1.66 1.66 0 0 0-1.66-1.66Z" />
    </svg>
  );
}

export default function CourseCertificateCard({ data }: { data: CourseCertificateSidebarData }) {
  const linkedinUrl = data.linkedinUrl || "https://www.linkedin.com/company/empiric-management-solutions/";

  return (
    <aside className="flex w-full flex-col overflow-hidden rounded-[21px] bg-linear-to-b from-[#CDE2FF]/55 via-white to-white">
      <div className="relative w-full bg-white">
        <div className="w-full h-full flex items-center justify-center">
          <Image
            src={data.image}
            alt={data.imageAlt}
            width={1920}
            height={1080}
            className="w-auto object-contain h-100"
            loading="eager"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-700 px-8 py-3 text-base font-medium tracking-tight text-white transition hover:bg-primary-500 cursor-pointer"
        >
          <LinkedInIcon className="size-5" />
          {data.ctaLabel || "Connect With Us on LinkedIn"}
        </a>
      </div>
    </aside>
  );
}
