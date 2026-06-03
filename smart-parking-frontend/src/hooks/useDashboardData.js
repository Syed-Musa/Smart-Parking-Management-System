import { useCallback } from "react";
import { fetchDashboardStats } from "@/services/dashboardService";
import { useApi } from "@/hooks/useApi";
import { useParkingSyncListener } from "@/hooks/useParkingSyncListener";

const REFRESH_INTERVAL_MS = 60_000;

export function useDashboardData() {
  const fetcher = useCallback(() => fetchDashboardStats(), []);

  const { data, error, isLoading, isValidating, refresh } = useApi(fetcher, {
    errorMessage: "Failed to load dashboard statistics",
    refreshInterval: REFRESH_INTERVAL_MS,
    keepPreviousData: true,
  });

  useParkingSyncListener(refresh);

  return {
    metrics: data,
    isLoading,
    isValidating,
    error,
    refresh,
  };
}
