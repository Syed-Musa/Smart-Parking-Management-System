/**
 * Parse datetime-local value (YYYY-MM-DDTHH:mm) as local wall-clock time.
 */
export function parseLocalDateTime(value) {
  if (!value) return null;
  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return null;

  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);

  if (
    [year, month, day, hours, minutes].some((n) => Number.isNaN(n)) ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }

  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

/**
 * Send local wall-clock time to backend (no UTC conversion).
 * Jackson LocalDateTime expects yyyy-MM-dd'T'HH:mm:ss
 */
export function toBackendDateTime(value) {
  if (!value) return value;
  if (value.length === 16) return `${value}:00`;
  return value;
}

/** Default datetime-local: now + offset hours (rounded to next 15 min). */
export function defaultDateTimeLocal(hoursFromNow = 1) {
  const d = new Date();
  d.setHours(d.getHours() + hoursFromNow);
  const minutes = Math.ceil(d.getMinutes() / 15) * 15;
  d.setMinutes(minutes, 0, 0);

  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
