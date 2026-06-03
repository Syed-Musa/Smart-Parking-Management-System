import { motion } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MotionStagger } from "@/components/motion/MotionStagger";
import { HistoryStats } from "@/components/history/HistoryStats";
import { HistoryTable } from "@/components/history/HistoryTable";
import { ParkingHistoryEmpty } from "@/components/history/ParkingHistoryEmpty";
import { ParkingHistorySkeleton } from "@/components/history/ParkingHistorySkeleton";
import { useParkingHistory } from "@/hooks/useParkingHistory";
import { cn } from "@/utils/cn";

export function ParkingHistoryPage() {
  const { tickets, stats, error, isLoading, isValidating, refresh } =
    useParkingHistory();

  if (isLoading && tickets.length === 0) {
    return <ParkingHistorySkeleton />;
  }

  if (error && tickets.length === 0) {
    return (
      <div
        className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center"
        role="alert"
      >
        <AlertCircle className="h-12 w-12 text-destructive" aria-hidden />
        <h2 className="text-lg font-semibold text-destructive">{error}</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Ensure the API is running. History is loaded from{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            GET /api/tickets
          </code>
          .
        </p>
        <Button onClick={refresh}>Retry</Button>
      </div>
    );
  }

  return (
    <MotionStagger className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Parking history
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Review past parking sessions, durations, and ticket status from the
            smart parking system.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={refresh}
          disabled={isValidating}
        >
          <RefreshCw
            className={cn("h-4 w-4", isValidating && "animate-spin")}
            aria-hidden
          />
          Refresh
        </Button>
      </motion.header>

      {error && tickets.length > 0 && (
        <Card className="border-destructive/40 bg-destructive/5" role="alert">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={refresh}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <HistoryStats stats={stats} />

      {tickets.length === 0 ? (
        <ParkingHistoryEmpty />
      ) : (
        <HistoryTable tickets={tickets} />
      )}
    </MotionStagger>
  );
}
