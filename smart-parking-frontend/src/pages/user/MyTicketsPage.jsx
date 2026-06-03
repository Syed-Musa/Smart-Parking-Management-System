import { Fragment, useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Search, Ticket, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { PaymentStatusBadge } from "@/components/payment/PaymentStatusBadge";
import { TicketCard } from "@/components/payment/TicketCard";
import { DownloadTicketPdfButton } from "@/components/tickets/DownloadTicketPdfButton";
import { fetchMyTickets } from "@/services/ticketService";
import { useApi } from "@/hooks/useApi";
import { useParkingSyncListener } from "@/hooks/useParkingSyncListener";
import { normalizeVehicleNumber } from "@/utils/ticketValidation";
import { formatDateTime } from "@/utils/format";

export function MyTicketsPage() {
  const [filter, setFilter] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const fetcher = useCallback(() => fetchMyTickets(), []);
  const { data: tickets, isLoading, error, refresh, isValidating } = useApi(fetcher, {
    errorMessage: "Failed to load tickets",
    keepPreviousData: true,
  });

  useParkingSyncListener(refresh);

  const normalizedFilter = normalizeVehicleNumber(filter);
  const filtered = (tickets ?? []).filter((t) =>
    normalizedFilter ? t.vehicleNumber?.includes(normalizedFilter) : true
  );

  const activePaid = filtered.find(
    (t) => t.paymentStatus === "PAID" && t.status === "ACTIVE"
  );

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My parking tickets"
        description="Payment status and QR passes for your registered vehicles."
        onRefresh={refresh}
        isRefreshing={isValidating}
      />

      <div className="flex flex-wrap gap-3">
        <Button asChild className="gap-2">
          <Link to="/user/book">
            <CreditCard className="h-4 w-4" />
            Book & Pay
          </Link>
        </Button>
      </div>

      {activePaid && (
        <TicketCard ticket={activePaid} />
      )}

      <Card className="glass-card">
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-semibold">Parking sessions</h3>
            <div className="relative max-w-xs flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Filter by plate..."
                value={filter}
                onChange={(e) => setFilter(normalizeVehicleNumber(e.target.value))}
                className="pl-9 font-mono uppercase"
              />
            </div>
          </div>

          {isLoading && !tickets?.length ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error && !tickets?.length ? (
            <p className="py-8 text-center text-destructive">{error}</p>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Ticket className="mx-auto mb-3 h-10 w-10 opacity-40" />
              <p>No tickets yet</p>
              <Button asChild variant="link" className="mt-2">
                <Link to="/user/book">Book your first slot</Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border/50">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="px-4 py-3">Bay</th>
                    <th className="px-4 py-3">Entry</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Session</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <Fragment key={t.id}>
                      <tr className="border-b border-border/40 last:border-0">
                        <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
                        <td className="px-4 py-3 font-mono font-semibold">{t.vehicleNumber}</td>
                        <td className="px-4 py-3 font-mono text-muted-foreground">
                          {t.slotNumber ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatDateTime(t.entryTime)}
                        </td>
                        <td className="px-4 py-3">
                          <PaymentStatusBadge paymentStatus={t.paymentStatus} />
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{t.status}</td>
                        <td className="px-4 py-3">
                          {t.paymentStatus === "PAID" && (
                            <div className="flex flex-wrap items-center justify-end gap-1">
                              <DownloadTicketPdfButton ticket={t} label="PDF" />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setExpandedId(expandedId === t.id ? null : t.id)
                                }
                              >
                                {expandedId === t.id ? "Hide QR" : "Show QR"}
                              </Button>
                            </div>
                          )}
                          {t.paymentStatus === "FAILED" && (
                            <Button variant="outline" size="sm" asChild>
                              <Link to="/user/book">Retry</Link>
                            </Button>
                          )}
                        </td>
                      </tr>
                      {expandedId === t.id && t.paymentStatus === "PAID" && (
                        <tr>
                          <td colSpan={7} className="px-4 pb-4">
                            <TicketCard ticket={t} className="max-w-md" />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
