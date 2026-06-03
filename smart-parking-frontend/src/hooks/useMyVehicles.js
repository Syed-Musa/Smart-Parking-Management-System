import { useCallback } from "react";
import { fetchMyVehicles, saveVehicle } from "@/services/vehicleService";
import { useApi } from "@/hooks/useApi";

export function useMyVehicles() {
  const fetcher = useCallback(() => fetchMyVehicles(), []);

  const {
    data: vehicles,
    error,
    isLoading,
    isValidating,
    refresh,
    mutate,
  } = useApi(fetcher, {
    errorMessage: "Failed to load your vehicles",
    keepPreviousData: true,
  });

  const registerVehicle = useCallback(
    async (payload) => {
      const created = await saveVehicle(payload);
      mutate((prev) => {
        const list = prev ?? [];
        const exists = list.some((v) => v.vehicleNumber === created.vehicleNumber);
        if (exists) {
          return list.map((v) =>
            v.vehicleNumber === created.vehicleNumber ? created : v
          );
        }
        return [created, ...list];
      });
      await refresh();
      return created;
    },
    [mutate, refresh]
  );

  return {
    vehicles: vehicles ?? [],
    error,
    isLoading,
    isValidating,
    refresh,
    registerVehicle,
  };
}
