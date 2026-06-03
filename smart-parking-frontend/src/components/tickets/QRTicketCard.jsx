import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Clock, Copy, MapPin, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DownloadTicketPdfButton } from "@/components/tickets/DownloadTicketPdfButton";
import { TicketStatusBadge } from "@/components/history/TicketStatusBadge";
import { formatDateTime } from "@/utils/format";
import { cn } from "@/utils/cn";

export function QRTicketCard({ ticket, qrData, className, compact = false }) {
  if (!ticket) return null;

  const code = qrData ?? ticket.ticketId ?? ticket.id;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticketId ?? ticket.id);
      toast.success("Ticket ID copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card
        className={cn(
          "ticket-card-print overflow-hidden border-primary/30 bg-gradient-to-br from-card via-card to-primary/5 shadow-xl shadow-primary/10",
          className
        )}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-primary via-accent to-primary" />
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base">Smart Parking Pass</CardTitle>
                <p className="font-mono text-xs text-muted-foreground">
                  {ticket.ticketId ?? ticket.id}
                </p>
              </div>
            </div>
            <TicketStatusBadge status={ticket.status} />
          </div>
        </CardHeader>
        <CardContent className={cn("space-y-4", compact && "pb-4")}>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3 text-sm">
              <p>
                <span className="text-muted-foreground">Vehicle</span>
                <br />
                <span className="font-mono text-lg font-bold tracking-wide">
                  {ticket.vehicleNumber}
                </span>
              </p>
              {ticket.slotNumber && (
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span>
                    <span className="text-muted-foreground">Bay </span>
                    <span className="font-mono font-semibold">{ticket.slotNumber}</span>
                  </span>
                </p>
              )}
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Entry: {formatDateTime(ticket.entryTime)}
              </p>
            </div>

            <div className="ticket-qr-wrap flex flex-col items-center rounded-xl border border-border/60 bg-white p-3 shadow-inner dark:bg-white">
              <QRCodeSVG
                value={code}
                size={compact ? 140 : 176}
                level="H"
                includeMargin={false}
              />
              <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-widest text-gray-600">
                Scan at exit
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <DownloadTicketPdfButton
              ticket={{ ...ticket, ticketId: ticket.ticketId ?? ticket.id }}
              label="Download PDF pass"
              className="flex-1 sm:flex-initial"
            />
            <Button variant="outline" size="sm" className="gap-1.5" onClick={copyId}>
              <Copy className="h-3.5 w-3.5" />
              Copy ticket ID
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Save or print the PDF to hand to the driver at the gate.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
