import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { FILTER_TABS, SLOT_FILTER_ALL } from "@/utils/slotStatus";
import { formatNumber } from "@/utils/format";
import { useMotionConfig } from "@/utils/motion";

export function SlotFilterTabs({ activeFilter, onFilterChange, stats }) {
  const { reduce, spring } = useMotionConfig();

  const getCount = (tabId) => {
    if (tabId === SLOT_FILTER_ALL) return stats.total;
    return stats[tabId] ?? 0;
  };

  return (
    <div
      className="flex flex-wrap gap-2"
      role="tablist"
      aria-label="Filter parking bays by status"
    >
      {FILTER_TABS.map((tab) => {
        const isActive = activeFilter === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onFilterChange(tab.id)}
            className={cn(
              "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "text-primary-foreground"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="slot-filter-pill"
                className="absolute inset-0 rounded-lg bg-primary shadow-sm"
                transition={reduce ? { duration: 0 } : spring}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                  isActive ? "bg-primary-foreground/20" : "bg-muted"
                )}
              >
                {formatNumber(getCount(tab.id))}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
