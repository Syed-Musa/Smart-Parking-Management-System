import { useCallback, useState } from "react";
import { createTicketEntry, validateTicketExit } from "@/services/ticketService";
import { getApiErrorMessage } from "@/utils/apiError";
import { emitParkingSync } from "@/utils/parkingSync";

export function useTicketWorkflow() {
  const [issuedTicket, setIssuedTicket] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [exitReceipt, setExitReceipt] = useState(null);
  const [isIssuing, setIsIssuing] = useState(false);
  const [isProcessingExit, setIsProcessingExit] = useState(false);
  const [issueError, setIssueError] = useState(null);
  const [exitError, setExitError] = useState(null);

  const clearIssue = useCallback(() => {
    setIssuedTicket(null);
    setQrData(null);
    setIssueError(null);
  }, []);

  const clearExit = useCallback(() => {
    setExitReceipt(null);
    setExitError(null);
  }, []);

  const issueEntry = useCallback(async (vehicleNumber) => {
    setIsIssuing(true);
    setIssueError(null);
    setIssuedTicket(null);
    setQrData(null);
    try {
      const result = await createTicketEntry(vehicleNumber);
      setIssuedTicket(result.ticket);
      setQrData(result.qrData);
      emitParkingSync();
      return result;
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not issue parking ticket");
      setIssueError(message);
      throw err;
    } finally {
      setIsIssuing(false);
    }
  }, []);

  const processExit = useCallback(async (ticketId) => {
    setIsProcessingExit(true);
    setExitError(null);
    setExitReceipt(null);
    try {
      const ticket = await validateTicketExit(ticketId);
      setExitReceipt(ticket);
      return ticket;
    } catch (err) {
      const message = getApiErrorMessage(err, "Exit validation failed");
      setExitError(message);
      throw err;
    } finally {
      setIsProcessingExit(false);
    }
  }, []);

  return {
    issuedTicket,
    qrData,
    exitReceipt,
    isIssuing,
    isProcessingExit,
    issueError,
    exitError,
    issueEntry,
    processExit,
    clearIssue,
    clearExit,
  };
}

