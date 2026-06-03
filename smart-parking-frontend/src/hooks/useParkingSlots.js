import { useCallback, useEffect, useMemo, useState } from "react";
import { useParkingSyncListener } from "@/hooks/useParkingSyncListener";
import { emitParkingSync } from "@/utils/parkingSync";
import {
  fetchAllParkingSlots,
  registerParkingSlot,
} from "@/services/parkingSlotService";
import { useApi } from "@/hooks/useApi";
import {
  countSlotsByStatus,
  filterSlotsByStatus,
  SLOT_FILTER_ALL,
} from "@/utils/slotStatus";

const REFRESH_INTERVAL_MS = 30_000;

export function useParkingSlots() {
  const [lastUpdated, setLastUpdated] = useState(null);
  const [statusFilter, setStatusFilter] = useState(SLOT_FILTER_ALL);

  const fetcher = useCallback(async () => {
    const slots = await fetchAllParkingSlots();
    return slots;
  }, []);

  const { data, error, isLoading, isValidating, refresh, mutate } = useApi(
    fetcher,
    {
      errorMessage: "Failed to load parking slots",
      refreshInterval: REFRESH_INTERVAL_MS,
      keepPreviousData: true,
    }
  );

  const slots = data ?? [];

  useEffect(() => {
    if (data) setLastUpdated(new Date());
  }, [data]);

  const stats = useMemo(() => countSlotsByStatus(slots), [slots]);

  const filteredSlots = useMemo(
    () => filterSlotsByStatus(slots, statusFilter),
    [slots, statusFilter]
  );

  useParkingSyncListener(refresh);

  const addSlot = useCallback(
    async (payload) => {
      const created = await registerParkingSlot(payload);
      mutate((prev) => [...(prev ?? []), created].sort((a, b) =>
        a.slotNumber.localeCompare(b.slotNumber)
      ));
      setLastUpdated(new Date());
      emitParkingSync();
      await refresh();
      return created;
    },
    [refresh, mutate]
  );

  return {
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
    mutate,
  };
}
