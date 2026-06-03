import axiosInstance from "@/api/axiosInstance";
import { mapTicket } from "@/services/ticketService";

export async function initiatePayment(vehicleNumber) {
  const { data } = await axiosInstance.post("/api/tickets/initiate-payment", {
    vehicleNumber: vehicleNumber.trim().toUpperCase(),
  });
  return {
    orderId: data.orderId,
    amount: data.amount,
    currency: data.currency ?? "INR",
    keyId: data.keyId,
    ticketId: data.ticketId,
  };
}

export async function verifyPayment({
  ticketId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  const { data } = await axiosInstance.post("/api/tickets/verify-payment", {
    ticketId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });
  return mapTicket(data);
}

export async function cancelPayment(ticketId) {
  const normalizedId = ticketId.trim().toUpperCase();
  const { data } = await axiosInstance.post(
    `/api/tickets/${encodeURIComponent(normalizedId)}/cancel-payment`
  );
  return mapTicket(data);
}
