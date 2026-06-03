import { cn } from "@/utils/cn";

const paymentConfig = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-400 ring-amber-500/30",
    dot: "bg-amber-500 animate-pulse",
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-emerald-500/30",
    dot: "bg-emerald-500",
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-500/15 text-red-700 dark:text-red-400 ring-red-500/30",
    dot: "bg-red-500",
  },
};

export function PaymentStatusBadge({ paymentStatus }) {
  const status = paymentStatus ?? "PENDING";
  const config = paymentConfig[status] ?? {
    label: status,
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
