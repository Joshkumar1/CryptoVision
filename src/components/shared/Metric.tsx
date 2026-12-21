import { cn, formatPercentage } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MetricProps {
  label: string;
  value: string;
  change?: number | null;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function Metric({ label, value, change, size = "default", className }: MetricProps) {
  const sizeClasses = {
    sm: "text-base font-bold",
    default: "text-xl sm:text-2xl font-black tracking-tight",
    lg: "text-2xl sm:text-3xl font-black tracking-tight",
  };

  const isPositive = change != null && change > 0;
  const isNegative = change != null && change < 0;

  return (
    <div
      className={cn(
        "dg-card dg-card-hover group flex flex-col justify-between gap-3 p-4 sm:p-5 rounded-2xl",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-text-tertiary group-hover:text-text-primary transition-colors">
          {label}
        </span>
        {change != null && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full tabular leading-none shrink-0",
              isPositive
                ? "dg-badge-pos"
                : isNegative
                ? "dg-badge-neg"
                : "dg-pill"
            )}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : isNegative ? (
              <TrendingDown className="h-3 w-3" />
            ) : (
              <Minus className="h-3 w-3" />
            )}
            {formatPercentage(change)}
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <span className={cn("text-text-primary tabular leading-none", sizeClasses[size])}>
          {value}
        </span>
      </div>
    </div>
  );
}
