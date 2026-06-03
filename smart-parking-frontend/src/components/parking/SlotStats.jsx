import { Car, CircleParking, Clock, MapPin, Percent } from "lucide-react";
import { AnimatedCard } from "@/components/motion/AnimatedCard";
import { MotionStagger, MotionStaggerItem } from "@/components/motion/MotionStagger";
import { CardContent } from "@/components/ui/card";
import { formatNumber } from "@/utils/format";
import { cn } from "@/utils/cn";

const statItems = [
  {
    key: "total",
    label: "Total bays",
    icon: MapPin,
    getValue: (s) => s.total,
    className: "text-foreground",
    iconClass: "text-primary bg-primary/15",
  },
  {
    key: "AVAILABLE",
    label: "Available",
    icon: CircleParking,
    getValue: (s) => s.AVAILABLE,
    className: "text-emerald-600 dark:text-emerald-400",
    iconClass: "text-emerald-600 bg-emerald-500/15 dark:text-emerald-400",
  },
  {
    key: "OCCUPIED",
    label: "Occupied",
    icon: Car,
    getValue: (s) => s.OCCUPIED,
    className: "text-rose-600 dark:text-rose-400",
    iconClass: "text-rose-600 bg-rose-500/15 dark:text-rose-400",
  },
  {
    key: "RESERVED",
    label: "Reserved",
    icon: Clock,
    getValue: (s) => s.RESERVED,
    className: "text-amber-600 dark:text-amber-400",
    iconClass: "text-amber-600 bg-amber-500/15 dark:text-amber-400",
  },
];

export function SlotStats({ stats }) {
  const utilization =
    stats.total > 0
      ? Math.round(((stats.OCCUPIED + stats.RESERVED) / stats.total) * 100)
      : 0;

  return (
    <div className="space-y-3">
      <MotionStagger className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statItems.map(({ key, label, icon: Icon, getValue, className, iconClass }) => (
          <MotionStaggerItem key={key}>
            <AnimatedCard hover>
              <CardContent className="flex items-center gap-3 p-4">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                    iconClass
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-muted-foreground">
                    {label}
                  </p>
                  <p className={cn("text-2xl font-bold tabular-nums", className)}>
                    {formatNumber(getValue(stats))}
                  </p>
                </div>
              </CardContent>
            </AnimatedCard>
          </MotionStaggerItem>
        ))}
      </MotionStagger>

      {stats.total > 0 && (
        <div className="glass-card flex items-center gap-3 rounded-xl border border-border/60 px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Percent className="h-4 w-4" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground">
              Facility utilization
            </p>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 transition-all duration-500"
                  style={{ width: `${utilization}%` }}
                />
              </div>
              <span className="text-sm font-bold tabular-nums text-foreground">
                {utilization}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
