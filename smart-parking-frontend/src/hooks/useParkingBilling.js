import { useCallback, useState } from "react";
import {
  confirmTicketPayment,
  validateTicketExit,
} from "@/services/ticketService";
import { getApiErrorMessage } from "@/utils/apiError";
import { emitParkingSync } from "@/utils/parkingSync";

export function useParkingBilling() {
  const [receipt, setReceipt] = useState(null);
  const [isValidatingExit, setIsValidatingExit] = useState(false);
  const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
  const [exitError, setExitError] = useState(null);
  const [paymentError, setPaymentError] = useState(null);

  const clearReceipt = useCallback(() => {
    setReceipt(null);
    setExitError(null);
    setPaymentError(null);
  }, []);

  const processExitScan = useCallback(async (ticketId) => {
    setIsValidatingExit(true);
    setExitError(null);
    setPaymentError(null);
    try {
      const ticket = await validateTicketExit(ticketId);
      setReceipt(ticket);
      return ticket;
    } catch (err) {
      const message = getApiErrorMessage(err, "Exit validation failed");
      setExitError(message);
      throw err;
    } finally {
      setIsValidatingExit(false);
    }
  }, []);

  const confirmPayment = useCallback(async (ticketId) => {
    const id = ticketId ?? receipt?.ticketId;
    if (!id) return null;

    setIsConfirmingPayment(true);
    setPaymentError(null);
    try {
      const ticket = await confirmTicketPayment(id);
      setReceipt(ticket);
      emitParkingSync();
      return ticket;
    } catch (err) {
      const message = getApiErrorMessage(err, "Payment confirmation failed");
      setPaymentError(message);
      throw err;
    } finally {
      setIsConfirmingPayment(false);
    }
  }, [receipt?.ticketId]);

  return {
    receipt,
    isValidatingExit,
    isConfirmingPayment,
    exitError,
    paymentError,
    processExitScan,
    confirmPayment,
    clearReceipt,
    setReceipt,
  };
}
