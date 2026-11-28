import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock3,
  FlaskConical,
  PenLine,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { BadgeVariant } from "@/lib/mock-data";

export type ExtendedBadgeVariant = BadgeVariant | "lancar" | "macet";

const badgeConfig: Record<
  ExtendedBadgeVariant,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    Icon: typeof CheckCircle2;
  }
> = {
  tersedia: {
    label: "Tersedia",
    bg: "bg-status-green-bg",
    text: "text-status-green",
    border: "border-emerald-200",
    Icon: CheckCircle2,
  },
  lancar: {
    label: "Lancar",
    bg: "bg-status-green-bg",
    text: "text-status-green",
    border: "border-emerald-200",
    Icon: CheckCircle2,
  },
  padat: {
    label: "Padat >=90%",
    bg: "bg-status-amber-bg",
    text: "text-status-amber",
    border: "border-amber-200",
    Icon: AlertCircle,
  },
  penuh: {
    label: "Penuh",
    bg: "bg-status-red-bg",
    text: "text-status-red",
    border: "border-red-200",
    Icon: XCircle,
  },
  macet: {
    label: "Padat / Antre",
    bg: "bg-status-amber-bg",
    text: "text-status-amber",
    border: "border-amber-200",
    Icon: AlertCircle,
  },
  stale: {
    label: "Kedaluwarsa >120d",
    bg: "bg-status-stale-bg",
    text: "text-status-stale",
    border: "border-gray-300",
    Icon: Clock3,
  },
  manual: {
    label: "Manual",
    bg: "bg-status-manual-bg",
    text: "text-status-manual",
    border: "border-purple-200",
    Icon: PenLine,
  },
  simulasi: {
    label: "Simulasi PoC",
    bg: "bg-alert-info-bg",
    text: "text-alert-info",
    border: "border-sky-200",
    Icon: FlaskConical,
  },
  unavailable: {
    label: "Data tidak tersedia",
    bg: "bg-status-stale-bg",
    text: "text-status-stale",
    border: "border-gray-300",
    Icon: Ban,
  },
};

interface StatusBadgeProps {
  variant: ExtendedBadgeVariant;
  labelOverride?: string;
  className?: string;
}

export function StatusBadge({ variant, labelOverride, className }: StatusBadgeProps) {
  const cfg = badgeConfig[variant];
  const Icon = cfg.Icon;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors duration-200",
        cfg.bg,
        cfg.text,
        cfg.border,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span>{labelOverride ?? cfg.label}</span>
    </span>
  );
}
