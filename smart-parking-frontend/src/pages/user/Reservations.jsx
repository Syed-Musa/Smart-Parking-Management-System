import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Loader2, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchMyReservations, cancelReservation } from "@/services/reservationService";
import { useApi } from "@/hooks/useApi";
import { useParkingSyncListener } from "@/hooks/useParkingSyncListener";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime } from "@/utils/format";
import { emitParkingSync } from "@/utils/parkingSync";
import { cn } from "@/utils/cn";

const statusConfig = {
  UPCOMING: {
    label: "Upcoming",
    className: "bg-purple-500/15 text-purple-700 dark:text-purple-400 ring-purple-500/30",
    dot: "bg-purple-500",
  },
  ACTIVE: {
    label: "Active",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-emerald-500/30",
    dot: "bg-emerald-500",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-slate-500/15 text-slate-700 dark:text-slate-400 ring-slate-500/30",
    dot: "bg-slate-500",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-500/15 text-red-700 dark:text-red-400 ring-red-500/30",
    dot: "bg-red-500",
  },
};

function ReservationStatusBadge({ status }) {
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

export function Reservations() {
  const [cancellingId, setCancellingId] = useState(null);

  const fetcher = useCallback(() => fetchMyReservations(), []);
  const { data: reservations, isLoading, error, refresh, isValidating } = useApi(fetcher, {
    errorMessage: "Failed to load reservations",
    keepPreviousData: true,
  });

  useParkingSyncListener(refresh);

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      await cancelReservation(id);
      emitParkingSync();
      toast.success("Reservation cancelled — slot released");
      await refresh();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not cancel reservation"));
    } finally {
      setCancellingId(null);
    }
  };

  const list = reservations ?? [];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My reservations"
        description="Advance holds on parking bays — cancel upcoming reservations anytime."
        onRefresh={refresh}
        isRefreshing={isValidating}
      />

      <div className="flex flex-wrap gap-3">
        <Button asChild className="gap-2">
          <Link to="/user/reserve">
            <CalendarClock className="h-4 w-4" />
            Reserve a slot
          </Link>
        </Button>
      </div>

      {isLoading && !list.length ? (
        <Card className="glass-card">
          <CardContent className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      ) : error && !list.length ? (
        <Card className="glass-card">
          <CardContent className="py-12 text-center text-destructive">{error}</CardContent>
        </Card>
      ) : list.length === 0 ? (
        <Card className="glass-card border-dashed">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <MapPin className="mb-4 h-12 w-12 text-muted-foreground/40" />
            <h3 className="text-lg font-semibold">No reservations yet</h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Hold a bay in advance before you arrive. Pick an available slot and choose your time window.
            </p>
            <Button asChild className="mt-6 gap-2">
              <Link to="/user/reserve">
                <CalendarClock className="h-4 w-4" />
                Reserve a slot
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((reservation) => (
            <Card key={reservation.id} className="glass-card">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="font-mono text-base tracking-wide">
                      {reservation.reservationCode}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Bay {reservation.slotNumber}
                    </CardDescription>
                  </div>
                  <ReservationStatusBadge status={reservation.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Vehicle</dt>
                    <dd className="font-mono font-medium uppercase">{reservation.vehicleNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">From</dt>
                    <dd className="text-right">{formatDateTime(reservation.reservedFrom)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Until</dt>
                    <dd className="text-right">{formatDateTime(reservation.reservedUntil)}</dd>
                  </div>
                </dl>

                {reservation.status === "UPCOMING" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleCancel(reservation.id)}
                    disabled={cancellingId === reservation.id}
                  >
                    {cancellingId === reservation.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    Cancel reservation
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
