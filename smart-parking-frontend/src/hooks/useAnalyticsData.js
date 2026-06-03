import { useCallback } from "react";
import { fetchAnalyticsData } from "@/services/analyticsService";
import { useApi } from "@/hooks/useApi";
import { useParkingSyncListener } from "@/hooks/useParkingSyncListener";

const REFRESH_INTERVAL_MS = 60_000;

export function useAnalyticsData() {
  const fetcher = useCallback(() => fetchAnalyticsData(), []);

  const { data, error, isLoading, isValidating, refresh } = useApi(fetcher, {
    errorMessage: "Failed to load analytics",
    refreshInterval: REFRESH_INTERVAL_MS,
    keepPreviousData: true,
  });

  useParkingSyncListener(refresh);

  return {
    analytics: data,
    isLoading,
    isValidating,
    error,
    refresh,
  };
}
