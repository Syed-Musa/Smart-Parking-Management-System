import { useState } from "react";
import { Loader2, LogOut, ScanLine } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QrScanner } from "@/components/tickets/QrScanner";
import { ParkingReceiptCard } from "@/components/billing/ParkingReceiptCard";
import { InlineFormAlert } from "@/components/parking/InlineFormAlert";
import {
  extractTicketIdFromScan,
  normalizeTicketId,
  validateTicketId,
} from "@/utils/ticketValidation";
import { cn } from "@/utils/cn";

export function QRScannerPanel({
  receipt,
  onProcessExit,
  onConfirmPayment,
  onClearExit,
  isProcessingExit,
  isConfirmingPayment,
  exitError,
  paymentError,
  className,
}) {
  const [manualId, setManualId] = useState("");
  const [manualError, setManualError] = useState(null);
  const [scannerPaused, setScannerPaused] = useState(false);

  const runExit = async (rawId) => {
    const id = extractTicketIdFromScan(rawId) ?? normalizeTicketId(rawId);
    const validationError = validateTicketId(id);
    if (validationError) {
      setManualError(validationError);
      setScannerPaused(true);
      return;
    }
    setManualError(null);
    setScannerPaused(true);
    try {
      await onProcessExit(id);
    } catch {
      /* errors via props */
    }
  };

  const handleScan = (decodedText) => {
    if (isProcessingExit || isConfirmingPayment || scannerPaused || receipt) return;
    runExit(decodedText);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    runExit(manualId);
  };

  const handleDismiss = () => {
    setScannerPaused(false);
    setManualId("");
    setManualError(null);
    onClearExit?.();
  };

  if (receipt) {
    return (
      <ParkingReceiptCard
        ticket={receipt}
        onConfirmPayment={onConfirmPayment}
        onDismiss={handleDismiss}
        isConfirming={isConfirmingPayment}
        paymentError={paymentError}
        className={className}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05 }}
      className={cn("space-y-4", className)}
    >
      <Card className="terminal-panel glass-card overflow-hidden border-accent/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/20 text-accent">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Exit gate scanner</CardTitle>
              <CardDescription>
                Scan QR to calculate parking fee — confirm payment to release bay
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <InlineFormAlert type="error" message={exitError} />

          <QrScanner
            onScan={handleScan}
            paused={scannerPaused || isProcessingExit || isConfirmingPayment}
          />

          {isProcessingExit && (
            <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Validating ticket & calculating fee...
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">or manual entry</span>
            </div>
          </div>

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="flex-1 space-y-1">
              <Label htmlFor="manualTicketId" className="sr-only">
                Ticket ID
              </Label>
              <Input
                id="manualTicketId"
                placeholder="PK-XXXXXXXX"
                value={manualId}
                onChange={(e) => {
                  setManualId(normalizeTicketId(e.target.value));
                  setManualError(null);
                }}
                disabled={isProcessingExit}
                className={cn("font-mono", manualError && "border-destructive")}
              />
              {manualError && (
                <p className="text-xs text-destructive">{manualError}</p>
              )}
            </div>
            <Button type="submit" disabled={isProcessingExit} className="shrink-0 gap-1.5">
              <ScanLine className="h-4 w-4" />
              Validate
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
