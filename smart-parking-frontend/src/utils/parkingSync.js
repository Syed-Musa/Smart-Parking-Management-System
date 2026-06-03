export const PARKING_SYNC_EVENT = "smart-parking:sync";

export function emitParkingSync() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PARKING_SYNC_EVENT));
  }
}
