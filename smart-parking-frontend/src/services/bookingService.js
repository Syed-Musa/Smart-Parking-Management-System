import axiosInstance from "@/api/axiosInstance";

export function mapBooking(booking) {
  if (!booking) return null;
  return {
    id: booking.id,
    startTime: booking.startTime,
    endTime: booking.endTime ?? null,
    status: booking.status,
    amount: booking.amount ?? null,
    vehicleNumber: booking.vehicle?.vehicleNumber ?? null,
    vehicleType: booking.vehicle?.vehicleType ?? null,
    slotNumber: booking.slot?.slotNumber ?? null,
    brand: booking.vehicle?.brand ?? null,
    color: booking.vehicle?.color ?? null,
  };
}

export async function createBooking(payload) {
  const { data } = await axiosInstance.post("/booking/book", {
    vehicleNumber: payload.vehicleNumber.trim().toUpperCase(),
    vehicleType: payload.vehicleType,
    slotNumber: payload.slotNumber.trim().toUpperCase(),
    brand: payload.brand?.trim() || undefined,
    color: payload.color?.trim() || undefined,
  });
  return mapBooking(data);
}

export async function processBookingExit(vehicleNumber) {
  const { data } = await axiosInstance.post("/booking/exit", {
    vehicleNumber: vehicleNumber.trim().toUpperCase(),
  });
  return mapBooking(data);
}
