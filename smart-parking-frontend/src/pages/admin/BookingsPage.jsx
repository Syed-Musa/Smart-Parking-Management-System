import { motion } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import { BookingForm } from "@/components/bookings/BookingForm";
import { ExitProcessingCard } from "@/components/bookings/ExitProcessingCard";
import { SessionTable } from "@/components/bookings/SessionTable";
import { BookingsSkeleton } from "@/components/bookings/BookingsSkeleton";
import { Button } from "@/components/ui/button";
import { useBookingManagement } from "@/hooks/useBookingManagement";
import { cn } from "@/utils/cn";

export function BookingsPage() {
  const {
    todaySessions,
    availableSlots,
    lastUpdated,
    isLoading,
    isValidating,
    error,
    refreshAll,
    bookSlot,
    exitBooking,
  } = useBookingManagement();

  if (isLoading && !todaySessions.length) {
    return <BookingsSkeleton />;
  }

  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Booking Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create bay bookings, process vehicle exits, and monitor today&apos;s
            ticket sessions.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={refreshAll}
          disabled={isValidating}
        >
          <RefreshCw
            className={cn("h-4 w-4", isValidating && "animate-spin")}
          />
          Sync all
        </Button>
      </motion.header>

      {error && (
        <motion.div
          role="alert"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <div className="flex-1 text-sm">
            <p className="font-medium text-destructive">Failed to load data</p>
            <p className="text-muted-foreground">{error}</p>
          </div>
          <Button variant="outline" size="sm" onClick={refreshAll}>
            Retry
          </Button>
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <BookingForm
          availableSlots={availableSlots}
          onSubmit={bookSlot}
          isSlotsLoading={isLoading}
        />
        <ExitProcessingCard onSubmit={exitBooking} />
      </div>

      <SessionTable
        sessions={todaySessions}
        isLoading={isLoading}
        isValidating={isValidating}
        onRefresh={refreshAll}
        lastUpdated={lastUpdated}
      />
    </div>
  );
}
