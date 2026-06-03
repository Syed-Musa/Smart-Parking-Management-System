import { cn } from "@/utils/cn";
import { CardContent } from "@/components/ui/card";
import { AnimatedCard } from "@/components/motion/AnimatedCard";
import { MotionStaggerItem } from "@/components/motion/MotionStagger";
import { TrendingDown, TrendingUp } from "lucide-react";

const variants = {
  default: "from-primary/20 to-primary/5 text-primary",
  occupied: "from-orange-500/20 to-orange-500/5 text-orange-500 dark:text-orange-400",
  free: "from-emerald-500/20 to-emerald-500/5 text-emerald-600 dark:text-emerald-400",
  bookings: "from-violet-500/20 to-violet-500/5 text-violet-600 dark:text-violet-400",
  revenue: "from-amber-500/20 to-amber-500/5 text-amber-600 dark:text-amber-400",
};

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  trend,
  trendLabel,
  variant = "default",
  className,
}) {
  const trendUp = trend >= 0;

  return (
    <MotionStaggerItem className={className}>
      <AnimatedCard>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <p className="truncate text-3xl font-bold tracking-tight">{value}</p>
              {sublabel && (
                <p className="text-xs text-muted-foreground">{sublabel}</p>
              )}
              {trend !== undefined && trendLabel && (
                <div
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                    trendUp
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-destructive/15 text-destructive"
                  )}
                >
                  {trendUp ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {trend > 0 ? "+" : ""}
                  {trend}% {trendLabel}
                </div>
              )}
            </div>
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-inner",
                variants[variant] ?? variants.default
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </AnimatedCard>
    </MotionStaggerItem>
  );
}
