import { formatDuration } from "@/utils/format";

export function formatDurationFromMinutes(minutes) {
  if (minutes == null) return "—";
  const entry = new Date(Date.now() - minutes * 60000).toISOString();
  return formatDuration(entry, new Date().toISOString());
}

export function isPaymentPending(ticket) {
  return (
    ticket?.rawStatus === "PAYMENT_PENDING" ||
    ticket?.status === "PAYMENT_PENDING" ||
    ticket?.paymentStatus === "PENDING"
  );
}

export function isSessionCompleted(ticket) {
  return (
    ticket?.rawStatus === "COMPLETED" ||
    ticket?.status === "COMPLETED" ||
    ticket?.paymentStatus === "PAID"
  );
}

export function getPaymentStatusLabel(ticket) {
  if (ticket?.paymentStatus === "PAID" || ticket?.rawStatus === "COMPLETED") {
    return "Paid";
  }
  if (isPaymentPending(ticket)) {
    return "Payment pending";
  }
  if (ticket?.rawStatus === "ACTIVE" || ticket?.status === "ACTIVE") {
    return "Active session";
  }
  return ticket?.paymentStatus ?? "—";
}
