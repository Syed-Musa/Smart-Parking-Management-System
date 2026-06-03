import { motion } from "framer-motion";
import { Calendar, Clock, Loader2, MapPin, Ticket } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FeeBreakdown } from "@/components/billing/FeeBreakdown";
import { PaymentSummary } from "@/components/billing/PaymentSummary";
import { TicketStatusBadge } from "@/components/history/TicketStatusBadge";
import { InlineFormAlert } from "@/components/parking/InlineFormAlert";
import { formatDateTime, formatDuration } from "@/utils/format";
import { isPaymentPending, isSessionCompleted } from "@/utils/parkingBilling";
import { cn } from "@/utils/cn";

export function ParkingReceiptCard({
  ticket,
  onConfirmPayment,
  onDismiss,
  isConfirming = false,
  paymentError,
  className,
}) {
  if (!ticket) return null;

  const pending = isPaymentPending(ticket);
  const completed = isSessionCompleted(ticket);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      <Card className="overflow-hidden border-primary/25 shadow-xl shadow-primary/5">
        <div className="h-1.5 bg-gradient-to-r from-amber-500 via-primary to-emerald-500" />
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Parking exit receipt</CardTitle>
                <p className="font-mono text-xs text-muted-foreground">
                  {ticket.ticketId ?? ticket.id}
                </p>
              </div>
            </div>
            <TicketStatusBadge
              status={pending ? "PAYMENT_PENDING" : ticket.status}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-2.5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Vehicle</dt>
              <dd className="font-mono text-lg font-bold">{ticket.vehicleNumber}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                Bay
              </dt>
              <dd className="font-mono font-semibold">{ticket.slotNumber ?? "—"}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Entry
              </dt>
              <dd>{formatDateTime(ticket.entryTime)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Exit
              </dt>
              <dd>{formatDateTime(ticket.exitTime)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Duration
              </dt>
              <dd className="font-semibold">
                {ticket.feeBreakdown?.durationLabel ??
                  formatDuration(ticket.entryTime, ticket.exitTime)}
              </dd>
            </div>
          </dl>

          <PaymentSummary ticket={ticket} />

          <FeeBreakdown
            breakdown={ticket.feeBreakdown}
            amount={ticket.amount}
            vehicleType={ticket.vehicleType}
          />

          <InlineFormAlert type="error" message={paymentError} />

          {pending && onConfirmPayment && (
            <Button
              className="h-12 w-full text-base gap-2"
              onClick={() => onConfirmPayment(ticket.ticketId ?? ticket.id)}
              disabled={isConfirming}
            >
              {isConfirming ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming payment...
                </>
              ) : (
                "Confirm payment"
              )}
            </Button>
          )}

          {completed && (
            <p className="text-center text-sm text-emerald-600 dark:text-emerald-400">
              Payment confirmed · Bay {ticket.slotNumber} is now available
            </p>
          )}

          {onDismiss && (
            <Button
              variant={completed ? "default" : "outline"}
              className="w-full"
              onClick={onDismiss}
            >
              {completed ? "Process next vehicle" : "Cancel"}
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
