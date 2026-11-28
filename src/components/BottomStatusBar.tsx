import { Radio } from "lucide-react";
import { cn } from "@/lib/cn";

export interface StatusBarPill {
  label: string;
  count: number;
  tone: "green" | "amber" | "red" | "stale" | "neutral";
}

interface BottomStatusBarProps {
  pills: StatusBarPill[];
  lastSyncLabel: string;
  className?: string;
}

const toneStyles: Record<StatusBarPill["tone"], string> = {
  green: "text-emerald-300 border-emerald-500/30 bg-emerald-950/60",
  amber: "text-amber-300 border-amber-500/30 bg-amber-950/60",
  red: "text-red-300 border-red-500/30 bg-red-950/60",
  stale: "text-gray-300 border-white/15 bg-white/5",
  neutral: "text-sidebar-text border-white/15 bg-white/5",
};

export function BottomStatusBar({
  pills,
  lastSyncLabel,
  className,
}: BottomStatusBarProps) {
  return (
    <div
      className={cn(
        "flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-sidebar-border bg-sidebar-bg px-4 py-1.5 text-text-on-dark lg:px-6",
        className
      )}
      role="region"
      aria-label="Ringkasan status simpul"
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {pills.map((pill) => (
          <span
            key={pill.label}
            className={cn(
              "inline-flex items-center gap-2 rounded-md border px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase",
              toneStyles[pill.tone]
            )}
          >
            <span>{pill.label}</span>
            <span className="font-mono text-sm font-bold tabular-nums text-white">
              {pill.count}
            </span>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-sidebar-text-muted">
        <Radio className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
        <span>{lastSyncLabel}</span>
      </div>
    </div>
  );
}
