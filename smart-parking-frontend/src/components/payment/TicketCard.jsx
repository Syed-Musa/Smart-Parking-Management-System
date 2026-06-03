import { MapPin, Clock, Ticket } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentStatusBadge } from "@/components/payment/PaymentStatusBadge";
import { QRDisplay } from "@/components/payment/QRDisplay";
import { DownloadTicketPdfButton } from "@/components/tickets/DownloadTicketPdfButton";
import { formatDateTime } from "@/utils/format";
import { cn } from "@/utils/cn";

export function TicketCard({ ticket, className, showQr = true }) {
  if (!ticket) return null;

  const isPaid = ticket.paymentStatus === "PAID";
  const showPassQr = showQr && isPaid;

  return (
    <Card className={cn("glass-card overflow-hidden border-primary/20", className)}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-base">Parking pass</CardTitle>
              <p className="font-mono text-xs text-muted-foreground">
                {ticket.ticketId ?? ticket.id}
              </p>
            </div>
          </div>
          <PaymentStatusBadge paymentStatus={ticket.paymentStatus} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Vehicle</span>
              <br />
              <span className="font-mono text-lg font-bold">{ticket.vehicleNumber}</span>
            </p>
            {ticket.slotNumber && (
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span className="font-mono font-semibold">{ticket.slotNumber}</span>
              </p>
            )}
            <p className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {formatDateTime(ticket.entryTime)}
            </p>
            {ticket.amount != null && (
              <p className="font-semibold text-primary">₹{ticket.amount}</p>
            )}
          </div>
          {showPassQr && (
            <QRDisplay
              qrCodeBase64={ticket.qrCode}
              ticketId={ticket.ticketId ?? ticket.id}
            />
          )}
        </div>
        {ticket.paymentStatus === "PENDING" && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            Complete payment to receive your QR pass.
          </p>
        )}
        {ticket.paymentStatus === "FAILED" && (
          <p className="text-xs text-destructive">
            Payment failed. Book again from Book &amp; Pay.
          </p>
        )}
        {showPassQr && (
          <div className="space-y-2 border-t border-border/40 pt-4">
            <DownloadTicketPdfButton
              ticket={ticket}
              label="Download PDF pass"
              className="w-full sm:w-auto"
            />
            <p className="text-xs text-muted-foreground">
              Save this PDF on your phone or print it — scan the QR at exit.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
