import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatDuration, formatINR } from "@/utils/format";
import { cn } from "@/utils/cn";

function ActivityTypeBadge({ type }) {
  const isBooking = type === "BOOKING";
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        isBooking
          ? "bg-violet-500/15 text-violet-700 dark:text-violet-400"
          : "bg-primary/15 text-primary"
      )}
    >
      {isBooking ? "Booking" : "Ticket"}
    </span>
  );
}

export function RecentActivityTable({ activities, delay = 0 }) {
  return (
    <ChartCard
      title="Recent parking activity"
      description="Latest bookings and ticket sessions from the database"
      delay={delay}
      className="lg:col-span-2"
      action={
        <Button variant="ghost" size="sm" asChild className="text-primary">
          <Link to="/admin/bookings">
            Manage bookings
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      }
    >
      <div className="overflow-x-auto rounded-lg border border-border/50">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-border/60 bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Vehicle</th>
              <th className="px-4 py-3 font-medium">Slot</th>
              <th className="px-4 py-3 font-medium">Entry</th>
              <th className="px-4 py-3 font-medium">Exit</th>
              <th className="px-4 py-3 font-medium">Duration</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {activities.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                  No parking activity yet. Create a booking or ticket to see live data here.
                </td>
              </tr>
            ) : (
              activities.map((row, index) => (
                <tr
                  key={row.id}
                  className="dashboard-row-fade border-b border-border/40 transition-colors last:border-0 hover:bg-muted/20"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <td className="px-4 py-3">
                    <ActivityTypeBadge type={row.activityType} />
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold">{row.vehicleNumber}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {row.slotNumber ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDateTime(row.entryTime)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDateTime(row.exitTime)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {row.amount != null && row.status === "COMPLETED"
                      ? formatINR(row.amount)
                      : formatDuration(row.entryTime, row.exitTime)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
}
