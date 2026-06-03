import { useState } from "react";
import { ArrowRightLeft, LogIn, LogOut, Radio } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { TicketIssueForm } from "@/components/tickets/TicketIssueForm";
import { QRTicketCard } from "@/components/tickets/QRTicketCard";
import { QRScannerPanel } from "@/components/tickets/QRScannerPanel";
import { useTicketWorkflow } from "@/hooks/useTicketWorkflow";
import { useParkingBilling } from "@/hooks/useParkingBilling";
import { useParkingSlots } from "@/hooks/useParkingSlots";
import { useParkingSyncListener } from "@/hooks/useParkingSyncListener";
import { formatNumber } from "@/utils/format";
import { cn } from "@/utils/cn";

const MODES = {
  ENTRY: "entry",
  EXIT: "exit",
};

export function TicketScannerPage() {
  const [mode, setMode] = useState(MODES.ENTRY);
  const { stats, refresh: refreshSlots } = useParkingSlots();
  const entry = useTicketWorkflow();
  const billing = useParkingBilling();

  useParkingSyncListener(refreshSlots);

  const handleEntry = async (vehicleNumber) => {
    try {
      const result = await entry.issueEntry(vehicleNumber);
      toast.success(
        `Bay ${result.ticket.slotNumber} assigned · download PDF pass for the driver`
      );
    } catch {
      toast.error(entry.issueError ?? "Entry failed");
    }
  };

  const handleExitScan = async (ticketId) => {
    try {
      await billing.processExitScan(ticketId);
      toast.success("Fee calculated — confirm payment to release bay");
    } catch {
      /* exitError shown inline */
    }
  };

  const handleConfirmPayment = async (ticketId) => {
    try {
      await billing.confirmPayment(ticketId);
      toast.success("Payment confirmed · bay released");
    } catch {
      toast.error(billing.paymentError ?? "Payment failed");
    }
  };

  return (
    <div className="terminal-page space-y-6">
      <DashboardPageHeader
        title="Smart parking terminal"
        description="Entry assigns bays and issues QR passes. Exit scans calculate fees and confirm payment."
      />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="terminal-status-bar flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
      >
        <span className="terminal-pulse h-2 w-2 rounded-full bg-emerald-500" />
        <span className="font-medium text-primary">Terminal online</span>
        <span className="text-muted-foreground">·</span>
        <span className="flex items-center gap-1 text-muted-foreground">
          <Radio className="h-3.5 w-3.5" />
          {formatNumber(stats?.AVAILABLE ?? 0)} bays free ·{" "}
          {formatNumber(stats?.OCCUPIED ?? 0)} occupied
        </span>
      </motion.div>

      <div className="flex gap-2 rounded-xl border border-border/60 bg-muted/20 p-1">
        <button
          type="button"
          onClick={() => {
            setMode(MODES.ENTRY);
            billing.clearReceipt();
          }}
          className={cn(
            "terminal-tab flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-all",
            mode === MODES.ENTRY
              ? "bg-primary text-primary-foreground shadow-md"
              : "text-muted-foreground hover:bg-muted/50"
          )}
        >
          <LogIn className="h-4 w-4" />
          Entry terminal
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(MODES.EXIT);
            entry.clearIssue();
          }}
          className={cn(
            "terminal-tab flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-all",
            mode === MODES.EXIT
              ? "bg-accent text-accent-foreground shadow-md"
              : "text-muted-foreground hover:bg-muted/50"
          )}
        >
          <LogOut className="h-4 w-4" />
          Exit scanner
        </button>
      </div>

      <AnimatePresence mode="wait">
        {mode === MODES.ENTRY ? (
          <motion.div
            key="entry"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <TicketIssueForm
              onSubmit={handleEntry}
              isLoading={entry.isIssuing}
              error={entry.issueError}
            />
            <div className="space-y-4">
              {entry.issuedTicket ? (
                <>
                  <QRTicketCard ticket={entry.issuedTicket} qrData={entry.qrData} />
                  <button
                    type="button"
                    onClick={entry.clearIssue}
                    className="w-full rounded-lg border border-dashed border-border py-2 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    + Issue pass for another vehicle
                  </button>
                </>
              ) : (
                <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/10 p-8 text-center">
                  <ArrowRightLeft className="mb-4 h-10 w-10 text-muted-foreground/50" />
                  <p className="font-semibold">Awaiting vehicle</p>
                  <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    Vehicle entry auto-assigns a bay and generates a QR ticket (ID only).
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="exit"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="max-w-2xl mx-auto w-full"
          >
            <QRScannerPanel
              receipt={billing.receipt}
              onProcessExit={handleExitScan}
              onConfirmPayment={handleConfirmPayment}
              onClearExit={billing.clearReceipt}
              isProcessingExit={billing.isValidatingExit}
              isConfirmingPayment={billing.isConfirmingPayment}
              exitError={billing.exitError}
              paymentError={billing.paymentError}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
