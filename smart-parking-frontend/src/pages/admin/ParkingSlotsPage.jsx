import { useState } from "react";
import { AlertCircle, Clock, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MotionStagger } from "@/components/motion/MotionStagger";
import { AddSlotModal } from "@/components/parking/AddSlotModal";
import { ParkingLotGrid } from "@/components/parking/ParkingLotGrid";
import { ParkingSlotsSkeleton } from "@/components/parking/ParkingSlotsSkeleton";
import { SlotDetailModal } from "@/components/parking/SlotDetailModal";
import { SlotFilterTabs } from "@/components/parking/SlotFilterTabs";
import { SlotStats } from "@/components/parking/SlotStats";
import { useParkingSlots } from "@/hooks/useParkingSlots";
import { formatDateTime } from "@/utils/format";
import { cn } from "@/utils/cn";

export function ParkingSlotsPage() {
  const {
    slots,
    filteredSlots,
    stats,
    statusFilter,
    setStatusFilter,
    lastUpdated,
    isLoading,
    isValidating,
    error,
    refresh,
    addSlot,
  } = useParkingSlots();

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setDetailOpen(true);
  };

  const handleRefresh = async () => {
    try {
      await refresh();
      toast.success("Parking facility synced");
    } catch {
      toast.error("Could not refresh slots");
    }
  };

  if (isLoading && slots.length === 0) {
    return <ParkingSlotsSkeleton />;
  }

  if (error && slots.length === 0) {
    return (
      <div
        className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center"
        role="alert"
      >
        <AlertCircle className="h-12 w-12 text-destructive" aria-hidden />
        <h2 className="text-lg font-semibold text-destructive">{error}</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Sign in as admin and ensure the API is running on port 1997. Data is
          loaded from{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            GET /parkingslot/all
          </code>
          .
        </p>
        <Button onClick={handleRefresh}>Retry connection</Button>
      </div>
    );
  }

  return (
    <MotionStagger className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">
            Parking control center
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground lg:text-base">
            Live smart-city map of every bay — monitor occupancy, reservations,
            and availability in real time. Auto-syncs every 30 seconds.
          </p>
          {lastUpdated && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              Last updated {formatDateTime(lastUpdated.toISOString())}
              {isValidating && (
                <RefreshCw
                  className="ml-1 h-3 w-3 animate-spin text-primary"
                  aria-label="Syncing"
                />
              )}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isValidating}
            className="gap-2"
          >
            <RefreshCw
              className={cn("h-4 w-4", isValidating && "animate-spin")}
              aria-hidden
            />
            Sync facility
          </Button>
          <Button size="sm" className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden />
            Add slot
          </Button>
        </div>
      </header>

      {error && slots.length > 0 && (
        <Card className="border-destructive/40 bg-destructive/5" role="alert">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <SlotStats stats={stats} />

      <SlotFilterTabs
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        stats={stats}
      />

      <div className="relative">
        {isValidating && slots.length > 0 && (
          <div
            className="pointer-events-none absolute inset-0 z-20 rounded-2xl bg-background/30 backdrop-blur-[1px]"
            aria-hidden
          />
        )}
        <ParkingLotGrid
          slots={filteredSlots}
          allSlotsCount={slots.length}
          filterActive={statusFilter}
          onSlotSelect={handleSlotSelect}
          onAddSlot={() => setAddOpen(true)}
        />
      </div>

      <SlotDetailModal
        slot={selectedSlot}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />

      <AddSlotModal
        open={addOpen}
        onOpenChange={setAddOpen}
        onSubmit={addSlot}
      />
    </MotionStagger>
  );
}
