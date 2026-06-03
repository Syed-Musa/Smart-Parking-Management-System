import { Bike, Car, Truck } from "lucide-react";

export const VEHICLE_TYPES = [
  { value: "CAR", label: "Car" },
  { value: "BIKE", label: "Bike" },
  { value: "AUTO", label: "Auto / Rickshaw" },
];

export const VEHICLE_TYPE_ICONS = {
  CAR: Car,
  BIKE: Bike,
  AUTO: Truck,
};

export function getVehicleTypeIcon(type) {
  return VEHICLE_TYPE_ICONS[type] ?? Car;
}

export function getVehicleTypeLabel(type) {
  return VEHICLE_TYPES.find((t) => t.value === type)?.label ?? type ?? "Vehicle";
}
