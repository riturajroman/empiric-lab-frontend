import type { LucideIcon } from "lucide-react";
import {
  Award,
  BookOpen,
  Clock,
  Monitor,
  ShieldCheck,
  Star,
  User,
  Users,
} from "lucide-react";
import type { CourseInfoIcon, CourseInfoTone } from "@/types/courses";

export const COURSE_ICON_MAP: Record<CourseInfoIcon | "live", LucideIcon | null> = {
  clock: Clock,
  monitor: Monitor,
  user: User,
  shield: ShieldCheck,
  book: BookOpen,
  users: Users,
  star: Star,
  award: Award,
  live: null,
};

export const INFO_TONE_STYLES: Record<CourseInfoTone, { icon: string; bg: string }> = {
  purple: { icon: "text-[#7C3AED]", bg: "bg-[#F3E8FF]" },
  orange: { icon: "text-[#EA4E1A]", bg: "bg-[#FFF1E8]" },
  blue: { icon: "text-[#2563EB]", bg: "bg-[#DBEAFE]" },
  teal: { icon: "text-[#0D9488]", bg: "bg-[#CCFBF1]" },
};

/** Solid / gradient orange CTAs matching Figma */
export const ORANGE_SOLID =
  "bg-[#FF5A1F] text-white shadow-[0_6px_18px_rgba(255,90,31,0.28)] transition duration-200 hover:bg-[#EA4E1A]";

export const ORANGE_GRADIENT =
  "brand-gradient text-white shadow-[0_6px_18px_rgba(253,51,31,0.28)] transition duration-200 hover:brightness-105";
