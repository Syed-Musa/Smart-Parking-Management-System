import { useCallback, useMemo } from "react";
import { fetchMyTickets } from "@/services/ticketService";
import { useApi } from "@/hooks/useApi";
import {
  computeHistoryStats,
  sortTicketsNewestFirst,
} from "@/utils/ticketHistory";

export function useParkingHistory() {
  const fetcher = useCallback(() => fetchMyTickets(), []);

  const { data, error, isLoading, isValidating, refresh } = useApi(fetcher, {
    errorMessage: "Failed to load parking history",
    keepPreviousData: true,
  });

  const tickets = useMemo(
    () => sortTicketsNewestFirst(data ?? []),
    [data]
  );

  const stats = useMemo(() => computeHistoryStats(tickets), [tickets]);

  return {
    tickets,
    stats,
    error,
    isLoading,
    isValidating,
    refresh,
  };
}
