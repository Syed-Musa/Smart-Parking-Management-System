const VEHICLE_PATTERN = /^[A-Z0-9-]{4,15}$/;

export function normalizeVehicleNumber(value) {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

export function validateVehicleNumber(value) {
  const normalized = normalizeVehicleNumber(value);
  if (!normalized) return "Vehicle number is required";
  if (!VEHICLE_PATTERN.test(normalized)) {
    return "Use uppercase letters, numbers, and hyphens (e.g. MH12AB1234)";
  }
  return null;
}

export function normalizeTicketId(value) {
  return String(value ?? "").trim().toUpperCase();
}

export function validateTicketId(value) {
  const id = normalizeTicketId(value);
  if (!id) return "Ticket ID is required";
  if (!id.startsWith("PK-")) return "Invalid ticket format (expected PK-XXXXXXXX)";
  return null;
}

export function extractTicketIdFromScan(decodedText) {
  const raw = String(decodedText ?? "").trim().toUpperCase();
  if (!raw) return null;
  const pkMatch = raw.match(/PK-[A-Z0-9]+/);
  return pkMatch ? pkMatch[0] : raw;
}
