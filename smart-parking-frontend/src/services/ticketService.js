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

export function normalizeTicketStatus(status) {
  if (status === "EXITED") return "COMPLETED";
  if (status === "PAYMENT_PENDING") return "PAYMENT_PENDING";
  return status;
}

export function mapTicket(ticket) {
  if (!ticket) return null;
  const ticketId = ticket.ticketId ?? ticket.id;
  const rawStatus = ticket.status;
  return {
    ticketId,
    id: ticketId,
    vehicleNumber: ticket.vehicleNumber,
    slotNumber: ticket.slotNumber ?? null,
    entryTime: normalizeDateTime(ticket.entryTime),
    exitTime: normalizeDateTime(ticket.exitTime),
    status: normalizeTicketStatus(rawStatus),
    rawStatus,
    vehicleType: ticket.vehicleType ?? null,
    durationMinutes: ticket.durationMinutes ?? null,
    amount: ticket.amount ?? null,
    paymentStatus: ticket.paymentStatus ?? null,
    feeBreakdown: ticket.feeBreakdown ?? null,
    qrCode: ticket.qrCode ?? null,
    razorpayOrderId: ticket.razorpayOrderId ?? null,
    razorpayPaymentId: ticket.razorpayPaymentId ?? null,
  };
}

export async function fetchAllTickets() {
  const { data } = await axiosInstance.get("/api/tickets");
  return (data ?? []).map(mapTicket);
}

export async function fetchMyTickets() {
  const { data } = await axiosInstance.get("/api/tickets/mine");
  return (data ?? []).map(mapTicket);
}

/** Admin terminal: immediate QR, no Razorpay */
export async function createTicketEntry(vehicleNumber) {
  const { data } = await axiosInstance.post("/api/tickets/entry", {
    vehicleNumber: vehicleNumber.trim().toUpperCase(),
  });
  const ticket = mapTicket(data.ticket ?? data);
  const qrData = data.qrData ?? ticket.ticketId;
  return { ticket, qrData };
}

export async function validateTicketExit(ticketId) {
  const normalizedId = ticketId.trim().toUpperCase();
  const { data } = await axiosInstance.post(
    `/api/tickets/exit/${encodeURIComponent(normalizedId)}`
  );
  return mapTicket(data);
}

export async function confirmTicketPayment(ticketId) {
  const normalizedId = ticketId.trim().toUpperCase();
  const { data } = await axiosInstance.post(
    `/api/tickets/${encodeURIComponent(normalizedId)}/confirm-payment`
  );
  return mapTicket(data);
}

