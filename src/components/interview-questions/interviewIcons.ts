import {
  Briefcase,
  BookOpen,
  Cloud,
  GitBranch,
  Layers,
  RefreshCw,
  Rocket,
  Shield,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const INTERVIEW_ICON_MAP: Record<string, LucideIcon> = {
  layers: Layers,
  zap: Zap,
  refresh: RefreshCw,
  rocket: Rocket,
  git: GitBranch,
  briefcase: Briefcase,
  cloud: Cloud,
  users: Users,
  shield: Shield,
  book: BookOpen,
};
