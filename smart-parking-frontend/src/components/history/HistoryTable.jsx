import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TicketStatusBadge } from "@/components/history/TicketStatusBadge";
import { formatDateTime, formatDuration } from "@/utils/format";
import { getSessionDurationMinutes } from "@/utils/ticketHistory";

function HistoryRow({ ticket, index }) {
  const durationMinutes = getSessionDurationMinutes(
    ticket.entryTime,
    ticket.exitTime
  );

  return (
    <motion.tr
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="border-b border-border/60 transition-colors hover:bg-muted/40"
    >
      <td className="px-4 py-3 font-mono text-sm font-medium">
        {ticket.vehicleNumber}
      </td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
        {ticket.slotNumber ?? "—"}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {formatDateTime(ticket.entryTime)}
      </td>
      <td className="hidden px-4 py-3 text-sm text-muted-foreground sm:table-cell">
        {ticket.exitTime ? formatDateTime(ticket.exitTime) : "—"}
      </td>
      <td className="hidden px-4 py-3 text-sm font-medium md:table-cell">
        {formatDuration(ticket.entryTime, ticket.exitTime)}
        {ticket.status === "ACTIVE" && durationMinutes > 0 && (
          <span className="ml-1 text-xs font-normal text-muted-foreground">
            (ongoing)
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        <TicketStatusBadge status={ticket.status} />
      </td>
    </motion.tr>
  );
}

export function HistoryTable({ tickets }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="glass-card overflow-hidden">
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Session history</CardTitle>
              <CardDescription>
                {tickets.length} parking session{tickets.length !== 1 ? "s" : ""}{" "}
                · newest first
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Slot</th>
                  <th className="px-4 py-3">Entry time</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Exit time</th>
                  <th className="hidden px-4 py-3 md:table-cell">Duration</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket, index) => (
                  <HistoryRow key={ticket.id} ticket={ticket} index={index} />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
