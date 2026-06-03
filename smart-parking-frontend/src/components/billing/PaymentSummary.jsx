import { CreditCard, ShieldCheck } from "lucide-react";
import { cn } from "@/utils/cn";
import { formatINR } from "@/utils/format";
import { getPaymentStatusLabel, isPaymentPending, isSessionCompleted } from "@/utils/parkingBilling";

export function PaymentSummary({ ticket, className }) {
  if (!ticket) return null;

  const pending = isPaymentPending(ticket);
  const completed = isSessionCompleted(ticket);

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-xl border px-4 py-3",
        pending && "border-amber-500/40 bg-amber-500/10",
        completed && "border-emerald-500/40 bg-emerald-500/10",
        !pending && !completed && "border-border/50 bg-muted/20",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg",
            pending ? "bg-amber-500/20 text-amber-600" : "bg-emerald-500/20 text-emerald-600"
          )}
        >
          {completed ? (
            <ShieldCheck className="h-5 w-5" />
          ) : (
            <CreditCard className="h-5 w-5" />
          )}
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Payment status</p>
          <p className="font-semibold">{getPaymentStatusLabel(ticket)}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs text-muted-foreground">Amount due</p>
        <p className="text-2xl font-bold tabular-nums text-primary">
          {formatINR(ticket.amount ?? 0)}
        </p>
      </div>
    </div>
  );
}
