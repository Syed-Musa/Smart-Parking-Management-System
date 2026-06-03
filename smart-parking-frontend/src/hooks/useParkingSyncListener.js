import { useEffect } from "react";
import { PARKING_SYNC_EVENT } from "@/utils/parkingSync";

export function useParkingSyncListener(onSync) {
  useEffect(() => {
    if (!onSync) return undefined;
    const handler = () => onSync();
    window.addEventListener(PARKING_SYNC_EVENT, handler);
    return () => window.removeEventListener(PARKING_SYNC_EVENT, handler);
  }, [onSync]);
}
