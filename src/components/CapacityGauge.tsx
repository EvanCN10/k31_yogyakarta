import { cn } from "@/lib/cn";

interface CapacityGaugeProps {
  occupied: number;
  capacity: number;
  isStale?: boolean;
  label?: string;
  className?: string;
}

export function CapacityGauge({
  occupied,
  capacity,
  isStale = false,
  label = "Keterisian",
  className,
}: CapacityGaugeProps) {
  const safeCap = Math.max(1, capacity);
  const clamped = Math.min(safeCap, Math.max(0, occupied));
  const pct = Math.round((clamped / safeCap) * 100);

  const barColor = isStale
    ? "bg-status-stale"
    : clamped >= safeCap
      ? "bg-status-red"
      : pct >= 90
        ? "bg-status-amber"
        : "bg-status-green";

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-secondary">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-text-primary">
          {clamped}/{safeCap}{" "}
          <span className="text-text-secondary font-normal">({pct}%)</span>
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-surface-inset"
        role="progressbar"
        aria-label={`${label}: ${clamped} dari ${safeCap} petak (${pct}%)`}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeCap}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
