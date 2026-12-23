import { cn } from "@/lib/utils";

export function scoreColor(score: number) {
  if (score >= 85) return "text-emerald-500";
  if (score >= 65) return "text-amber-500";
  return "text-rose-500";
}

export function ScoreRing({
  value,
  size = 116,
  label,
}: {
  value: number;
  size?: number;
  label?: string;
}) {
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color =
    value >= 85 ? "stroke-emerald-500" : value >= 65 ? "stroke-amber-500" : "stroke-rose-500";
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Score ${value} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={9}
          className="stroke-muted"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={9}
          fill="none"
          stroke="currentColor"
          className={cn(color, "transition-all duration-700 ease-out")}
          style={{ color: "inherit", strokeDasharray: c, strokeDashoffset: offset }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-3xl font-bold", scoreColor(value))}>
          {value}
        </span>
        {label && (
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
