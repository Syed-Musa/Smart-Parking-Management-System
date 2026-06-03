import { cn } from "@/utils/cn";

const statusConfig = {
  ACTIVE: {
    label: "Active",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-emerald-500/30",
    dot: "bg-emerald-500 animate-pulse",
  },
  PAYMENT_PENDING: {
    label: "Payment pending",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-400 ring-amber-500/30",
    dot: "bg-amber-500 animate-pulse",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-slate-500/15 text-slate-700 dark:text-slate-400 ring-slate-500/30",
    dot: "bg-slate-500",
  },
  PENDING: {
    label: "Pending",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-400 ring-amber-500/30",
    dot: "bg-amber-500",
  },
  EXITED: {
    label: "Completed",
    className: "bg-slate-500/15 text-slate-700 dark:text-slate-400 ring-slate-500/30",
    dot: "bg-slate-500",
  },
};

export function TicketStatusBadge({ status }) {
  const config = statusConfig[status] ?? {
    label: status ?? "Unknown",
    className: "bg-muted text-muted-foreground ring-border",
    dot: "bg-muted-foreground",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        config.className
      )}
    >
      <span className={cn("mr-1.5 h-1.5 w-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
