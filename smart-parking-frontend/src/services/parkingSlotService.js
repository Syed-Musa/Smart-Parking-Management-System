import axiosInstance from "@/api/axiosInstance";

const SLOTS_ALL_ENDPOINT = "/parkingslot/all";

/** Normalize Java LocalDateTime (array or ISO string) for display */
function normalizeDateTime(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.length >= 3) {
    const [y, m, d, h = 0, min = 0, s = 0] = value;
    const date = new Date(y, m - 1, d, h, min, s);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

export function mapParkingSlot(slot) {
  if (!slot) return null;
  return {
    id: slot.id,
    slotNumber: slot.slotNumber,
    status: slot.status,
    slotType: slot.slotType,
    vehicleNumber: slot.vehicleNumber ?? null,
    vehicleType: slot.vehicleType ?? null,
    bookedSince: normalizeDateTime(slot.bookedSince),
    bookingId: slot.bookingId ?? null,
  };
}

export async function fetchAllParkingSlots() {
  const { data } = await axiosInstance.get(SLOTS_ALL_ENDPOINT);
  return (data ?? []).map(mapParkingSlot);
}

export async function registerParkingSlot({ slotNumber, slotType }) {
  const { data } = await axiosInstance.post("/parkingslot/register", {
    slotNumber: slotNumber.trim().toUpperCase(),
    slotType,
  });
  return mapParkingSlot({
    id: data.id,
    slotNumber: data.slotNumber,
    status: data.status,
    slotType: data.slotType,
  });
}
