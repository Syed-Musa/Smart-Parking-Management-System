import { useCallback, useMemo, useState } from "react";
import { useParkingSyncListener } from "@/hooks/useParkingSyncListener";
import { emitParkingSync } from "@/utils/parkingSync";
import { createBooking, processBookingExit } from "@/services/bookingService";
import { fetchAllParkingSlots } from "@/services/parkingSlotService";
import { fetchAllTickets } from "@/services/ticketService";
import { useApi } from "@/hooks/useApi";
import { getTodaySessions } from "@/utils/sessionFilters";
import { SLOT_STATUS } from "@/utils/slotStatus";

const REFRESH_INTERVAL_MS = 45_000;

export function useBookingManagement() {
  const [lastUpdated, setLastUpdated] = useState(null);

  const ticketsFetcher = useCallback(async () => {
    const tickets = await fetchAllTickets();
    setLastUpdated(new Date());
    return tickets;
  }, []);

  const slotsFetcher = useCallback(async () => {
    return fetchAllParkingSlots();
  }, []);

  const {
    data: tickets,
    error: ticketsError,
    isLoading: ticketsLoading,
    isValidating: ticketsValidating,
    refresh: refreshTickets,
  } = useApi(ticketsFetcher, {
    errorMessage: "Failed to load sessions",
    refreshInterval: REFRESH_INTERVAL_MS,
    keepPreviousData: true,
  });

  const {
    data: slots,
    error: slotsError,
    isLoading: slotsLoading,
    refresh: refreshSlots,
  } = useApi(slotsFetcher, {
    errorMessage: "Failed to load parking slots",
    keepPreviousData: true,
  });

  const todaySessions = useMemo(
    () => getTodaySessions(tickets ?? []),
    [tickets]
  );

  const availableSlots = useMemo(
    () => (slots ?? []).filter((s) => s.status === SLOT_STATUS.AVAILABLE),
    [slots]
  );

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshTickets(), refreshSlots()]);
  }, [refreshTickets, refreshSlots]);

  useParkingSyncListener(refreshAll);

  const bookSlot = useCallback(
    async (payload) => {
      const booking = await createBooking(payload);
      emitParkingSync();
      await refreshAll();
      return booking;
    },
    [refreshAll]
  );

  const exitBooking = useCallback(
    async (vehicleNumber) => {
      const booking = await processBookingExit(vehicleNumber);
      emitParkingSync();
      await refreshAll();
      return booking;
    },
    [refreshAll]
  );

  const isLoading = ticketsLoading || slotsLoading;
  const isValidating = ticketsValidating;
  const error = ticketsError || slotsError;

  return {
    todaySessions,
    availableSlots,
    lastUpdated,
    isLoading,
    isValidating,
    error,
    refreshAll,
    bookSlot,
    exitBooking,
  };
}
