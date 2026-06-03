import { motion } from "framer-motion";
import { RefreshCw, Ticket } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { formatDateTime, formatDuration } from "@/utils/format";
import { cn } from "@/utils/cn";

function SessionRow({ session, index }) {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="border-b border-border/60 transition-colors hover:bg-muted/40"
    >
      <td className="px-4 py-3 font-mono text-sm font-medium">
        {session.vehicleNumber}
      </td>
      <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground sm:table-cell">
        {session.slotNumber ?? session.id}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {formatDateTime(session.entryTime)}
      </td>
      <td className="hidden px-4 py-3 text-sm text-muted-foreground md:table-cell">
        {session.exitTime ? formatDateTime(session.exitTime) : "—"}
      </td>
      <td className="hidden px-4 py-3 text-sm lg:table-cell">
        {formatDuration(session.entryTime, session.exitTime)}
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={session.status} />
      </td>
    </motion.tr>
  );
}

export function SessionTable({
  sessions,
  isLoading,
  isValidating,
  onRefresh,
  lastUpdated,
}) {
  const activeCount = sessions.filter((s) => s.status === "ACTIVE").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="glass-card overflow-hidden">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Today&apos;s sessions</CardTitle>
              <CardDescription>
                {sessions.length} session{sessions.length !== 1 ? "s" : ""} today
                {activeCount > 0 && ` · ${activeCount} active`}
                {lastUpdated && (
                  <span className="hidden sm:inline">
                    {" "}
                    · Updated {formatDateTime(lastUpdated.toISOString())}
                  </span>
                )}
              </CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 self-start sm:self-center"
            onClick={onRefresh}
            disabled={isValidating}
          >
            <RefreshCw
              className={cn("h-4 w-4", isValidating && "animate-spin")}
            />
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? null : sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
              <Ticket className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-medium">No sessions today</p>
              <p className="max-w-sm text-xs text-muted-foreground">
                Ticket entries from the scanner or terminal will appear here.
                Bookings update bay occupancy separately.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Bay / ID</th>
                    <th className="px-4 py-3">Entry</th>
                    <th className="hidden px-4 py-3 md:table-cell">Exit</th>
                    <th className="hidden px-4 py-3 lg:table-cell">Duration</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session, index) => (
                    <SessionRow
                      key={session.id}
                      session={session}
                      index={index}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
