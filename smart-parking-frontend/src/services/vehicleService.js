import axiosInstance from "@/api/axiosInstance";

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

export function mapVehicle(vehicle) {
  if (!vehicle) return null;
  return {
    id: vehicle.id,
    vehicleNumber: vehicle.vehicleNumber,
    vehicleType: vehicle.vehicleType,
    brand: vehicle.brand ?? null,
    color: vehicle.color ?? null,
    registeredAt: normalizeDateTime(vehicle.registeredAt),
  };
}

export async function fetchMyVehicles() {
  const { data } = await axiosInstance.get("/vehicle/myVehicles");
  return (data ?? []).map(mapVehicle);
}

export async function saveVehicle({ vehicleNumber, vehicleType }) {
  const { data } = await axiosInstance.post("/vehicle/saveVehicle", {
    vehicleNumber: vehicleNumber.trim().toUpperCase(),
    vehicleType,
  });
  return mapVehicle(data);
}
