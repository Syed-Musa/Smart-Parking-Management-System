import { CalendarDays, Clock, History } from "lucide-react";
import { AnimatedCard } from "@/components/motion/AnimatedCard";
import { MotionStagger, MotionStaggerItem } from "@/components/motion/MotionStagger";
import { CardContent } from "@/components/ui/card";
import { formatNumber } from "@/utils/format";
import { formatTotalDuration } from "@/utils/ticketHistory";
import { cn } from "@/utils/cn";

const statItems = [
  {
    key: "totalSessions",
    label: "Total sessions",
    icon: History,
    getValue: (s) => formatNumber(s.totalSessions),
    className: "text-foreground",
    iconClass: "text-primary bg-primary/15",
  },
  {
    key: "totalDuration",
    label: "Total parking duration",
    icon: Clock,
    getValue: (s) => formatTotalDuration(s.totalDurationMinutes),
    className: "text-foreground",
    iconClass: "text-violet-600 bg-violet-500/15 dark:text-violet-400",
  },
  {
    key: "sessionsThisMonth",
    label: "Sessions this month",
    icon: CalendarDays,
    getValue: (s) => formatNumber(s.sessionsThisMonth),
    className: "text-foreground",
    iconClass: "text-amber-600 bg-amber-500/15 dark:text-amber-400",
  },
];

export function HistoryStats({ stats }) {
  return (
    <MotionStagger className="grid gap-3 sm:grid-cols-3">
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
                  {getValue(stats)}
                </p>
              </div>
            </CardContent>
          </AnimatedCard>
        </MotionStaggerItem>
      ))}
    </MotionStagger>
  );
}
