import axiosInstance from "@/api/axiosInstance";
import { toBackendDateTime } from "@/utils/datetime";

/** Normalize Java LocalDateTime (array or ISO string) */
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

export function mapReservation(raw) {
  if (!raw) return null;
  return {
    id: raw.id,
    reservationCode: raw.reservationCode,
    slotId: raw.slotId,
    slotNumber: raw.slotNumber,
    slotType: raw.slotType ?? null,
    vehicleNumber: raw.vehicleNumber,
    reservedFrom: normalizeDateTime(raw.reservedFrom),
    reservedUntil: normalizeDateTime(raw.reservedUntil),
    status: raw.status,
    createdAt: normalizeDateTime(raw.createdAt),
    userEmail: raw.userEmail ?? null,
    userName: raw.userName ?? null,
  };
}

export async function fetchMyReservations() {
  const { data } = await axiosInstance.get("/api/reservations/my");
  return (data ?? []).map(mapReservation);
}

export async function createReservation({ slotId, vehicleNumber, reservedFrom, reservedUntil }) {
  const { data } = await axiosInstance.post("/api/reservations/reserve", {
    slotId: Number(slotId),
    vehicleNumber: vehicleNumber.trim().toUpperCase(),
    reservedFrom: toBackendDateTime(reservedFrom),
    reservedUntil: toBackendDateTime(reservedUntil),
  });
  return mapReservation(data);
}

export async function cancelReservation(id) {
  const { data } = await axiosInstance.delete(`/api/reservations/${id}/cancel`);
  return mapReservation(data);
}

export async function fetchAllReservations() {
  const { data } = await axiosInstance.get("/api/reservations/all");
  return (data ?? []).map(mapReservation);
}
