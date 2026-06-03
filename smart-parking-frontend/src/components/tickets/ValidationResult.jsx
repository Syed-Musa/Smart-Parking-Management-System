import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export function ValidationResult({ type, title, message, ticket, onDismiss }) {
  const isSuccess = type === "success";

  return (
    <div
      className={cn(
        "terminal-result flex flex-col items-center gap-4 rounded-2xl border p-8 text-center",
        isSuccess
          ? "terminal-result-success border-emerald-500/40 bg-emerald-500/10"
          : "terminal-result-error border-red-500/40 bg-red-500/10"
      )}
      role="alert"
    >
      <div
        className={cn(
          "flex h-20 w-20 items-center justify-center rounded-full",
          isSuccess ? "bg-emerald-500/20 text-emerald-500" : "bg-red-500/20 text-red-500"
        )}
      >
        {isSuccess ? (
          <CheckCircle2 className="h-12 w-12" strokeWidth={2} />
        ) : (
          <XCircle className="h-12 w-12" strokeWidth={2} />
        )}
      </div>
      <div className="space-y-1">
        <h3
          className={cn(
            "text-xl font-bold",
            isSuccess ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"
          )}
        >
          {title}
        </h3>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      {ticket && (
        <div className="w-full rounded-lg border border-border/50 bg-background/50 px-4 py-3 text-left text-sm">
          <p>
            <span className="text-muted-foreground">Ticket:</span>{" "}
            <span className="font-mono font-semibold">{ticket.id}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Vehicle:</span>{" "}
            <span className="font-mono">{ticket.vehicleNumber}</span>
          </p>
        </div>
      )}
      {onDismiss && (
        <Button variant={isSuccess ? "default" : "outline"} onClick={onDismiss}>
          {isSuccess ? "Scan next vehicle" : "Try again"}
        </Button>
      )}
    </div>
  );
}
