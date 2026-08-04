import type { LucideIcon } from "lucide-react";
import {
  Award,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  CircleHelp,
  Clock,
  Layers,
  Lightbulb,
  Monitor,
  Network,
  ShieldCheck,
  Sparkles,
  Target,
  TrainFront,
} from "lucide-react";

export const BODY_ICON_MAP: Record<string, LucideIcon> = {
  check: CheckCircle2,
  lightbulb: Lightbulb,
  network: Network,
  target: Target,
  sparkles: Sparkles,
  layers: Layers,
  badge: BadgeCheck,
  clock: Clock,
  help: CircleHelp,
  monitor: Monitor,
  award: Award,
  shield: ShieldCheck,
  train: TrainFront,
  calendar: Calendar,
};

export const PRIMARY_GRADIENT =
  "linear-gradient(180deg, var(--color-primary-700) 0%, #0C2445 100%)";

export const ORANGE_GRADIENT =
  "brand-gradient text-white shadow-[0_6px_18px_rgba(253,51,31,0.28)] transition duration-200 hover:brightness-105";

export const BATCH_CARD_SHELL =
  "overflow-hidden rounded-3xl bg-linear-to-b from-white to-[#c2dcff] shadow-[-1px_4px_4px_rgba(0,0,0,0.25)]";

export const DOWNLOAD_CURRICULUM_BTN =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-linear-to-r from-primary-700 to-[#141b34] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110";

export const CARD_SHELL = "scroll-mt-[98px]";

export const SECTION_BADGE =
  "inline-flex w-fit items-center rounded-full border px-3 py-1 text-sm font-medium sm:text-base";

export const SECTION_LABEL_ORANGE = `${SECTION_BADGE} border-secondary-700 text-secondary-700`;

export const SECTION_LABEL_BLUE = `${SECTION_BADGE} border-primary-700 text-primary-700`;

export const SECTION_LABEL_NEUTRAL = `${SECTION_BADGE} border-black/40 text-slate-800`;

/** Use divs (not ul/li) so TipTap lists inside answers aren't nested list descendants. */
export const ACCORDION_LIST = "mt-6 flex flex-col";

/** Flat accordion rows — no card chrome (batch schedule keeps its own cards). */
export const ACCORDION_ITEM = "border-b border-black/10 last:border-b-0";

export const ACCORDION_TRIGGER =
  "flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors duration-200 hover:text-secondary-700 sm:py-5";

export const ACCORDION_TITLE =
  "min-w-0 flex-1 font-heading text-lg font-bold text-slate-900 sm:text-xl";

export const ACCORDION_ICON_WRAP =
  "flex size-6 shrink-0 items-center justify-center text-slate-900 transition-transform duration-300";

export const ACCORDION_PANEL =
  "grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none";

export const ACCORDION_PANEL_INNER = "min-h-0 overflow-hidden";

export const ACCORDION_CONTENT =
  "pb-5 pr-10 text-base leading-7 text-slate-700 sm:text-[17px] sm:leading-8 [&_p:first-child]:mt-0 [&_h2:first-child]:mt-0 [&_h3:first-child]:mt-0 [&_ul]:my-3 [&_ol]:my-3";
