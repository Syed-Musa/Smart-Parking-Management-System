import { useCallback } from "react";
import { verifyPayment, cancelPayment } from "@/services/paymentService";
import { getApiErrorMessage } from "@/utils/apiError";

function loadRazorpay() {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }
  return Promise.reject(new Error("Razorpay checkout script is not loaded"));
}

export function useRazorpay() {
  const openCheckout = useCallback(
    async ({
      orderId,
      amount,
      currency = "INR",
      keyId,
      ticketId,
      vehicleNumber,
      onSuccess,
      onDismiss,
      onFailure,
    }) => {
      const Razorpay = await loadRazorpay();
      const key = keyId ?? import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!key) {
        throw new Error("Razorpay key is not configured (VITE_RAZORPAY_KEY_ID)");
      }

      return new Promise((resolve, reject) => {
        const options = {
          key,
          amount,
          currency,
          order_id: orderId,
          name: "Smart Parking",
          description: vehicleNumber
            ? `Entry pass · ${vehicleNumber}`
            : "Parking entry pass",
          handler: async (response) => {
            try {
              const ticket = await verifyPayment({
                ticketId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              onSuccess?.(ticket);
              resolve(ticket);
            } catch (err) {
              const message = getApiErrorMessage(
                err,
                "Payment verification failed"
              );
              onFailure?.(message);
              reject(err);
            }
          },
          modal: {
            ondismiss: async () => {
              try {
                await cancelPayment(ticketId);
              } catch {
                /* slot may already be released */
              }
              onDismiss?.();
              resolve(null);
            },
          },
          theme: { color: "#6366f1" },
        };

        const rzp = new Razorpay(options);
        rzp.on("payment.failed", async () => {
          try {
            await cancelPayment(ticketId);
          } catch {
            /* ignore */
          }
          const message = "Payment failed. Please try again.";
          onFailure?.(message);
          reject(new Error(message));
        });
        rzp.open();
      });
    },
    []
  );

  return { openCheckout };
}
