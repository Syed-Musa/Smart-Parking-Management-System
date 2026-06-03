import { useState } from "react";
import { Loader2, LogOut, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QrScanner } from "@/components/tickets/QrScanner";
import { ValidationResult } from "@/components/tickets/ValidationResult";
import { validateTicketExit } from "@/services/ticketService";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  extractTicketIdFromScan,
  normalizeTicketId,
  validateTicketId,
} from "@/utils/ticketValidation";
import { cn } from "@/utils/cn";

export function ExitValidationPanel({ className }) {
  const [manualId, setManualId] = useState("");
  const [manualError, setManualError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [scannerPaused, setScannerPaused] = useState(false);

  const processExit = async (ticketId) => {
    const id = extractTicketIdFromScan(ticketId) ?? normalizeTicketId(ticketId);
    const validationError = validateTicketId(id);
    if (validationError) {
      setResult({
        type: "error",
        title: "Invalid ticket",
        message: validationError,
      });
      setScannerPaused(true);
      toast.error(validationError);
      return;
    }

    setIsLoading(true);
    setResult(null);
    try {
      const ticket = await validateTicketExit(id);
      setResult({
        type: "success",
        title: "Exit approved",
        message: "Vehicle may leave the facility. Ticket marked as exited.",
        ticket,
      });
      setScannerPaused(true);
      toast.success(`Exit validated for ${ticket.vehicleNumber}`);
    } catch (err) {
      const message = getApiErrorMessage(err, "Exit validation failed");
      setResult({
        type: "error",
        title: "Exit denied",
        message,
      });
      setScannerPaused(true);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScan = (decodedText) => {
    if (isLoading || scannerPaused) return;
    processExit(decodedText);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const err = validateTicketId(manualId);
    if (err) {
      setManualError(err);
      return;
    }
    setManualError(null);
    processExit(manualId);
  };

  const resetScanner = () => {
    setResult(null);
    setScannerPaused(false);
    setManualId("");
    setManualError(null);
  };

  return (
    <div className={cn("space-y-4", className)}>
      <Card className="terminal-panel glass-card border-accent/20 overflow-hidden">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/20 text-accent">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Exit gate scanner</CardTitle>
              <CardDescription>
                Scan the QR pass or enter ticket ID to validate departure
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {result ? (
            <ValidationResult
              type={result.type}
              title={result.title}
              message={result.message}
              ticket={result.ticket}
              onDismiss={resetScanner}
            />
          ) : (
            <>
              <QrScanner onScan={handleScan} paused={scannerPaused || isLoading} />

              {isLoading && (
                <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Validating exit...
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
                  <Label htmlFor="ticketId" className="sr-only">
                    Ticket ID
                  </Label>
                  <Input
                    id="ticketId"
                    placeholder="PK-XXXXXXXX"
                    value={manualId}
                    onChange={(e) => {
                      setManualId(normalizeTicketId(e.target.value));
                      setManualError(null);
                    }}
                    disabled={isLoading}
                    className={cn("font-mono", manualError && "border-destructive")}
                  />
                  {manualError && (
                    <p className="text-xs text-destructive">{manualError}</p>
                  )}
                </div>
                <Button type="submit" disabled={isLoading} className="shrink-0 gap-1.5">
                  <ScanLine className="h-4 w-4" />
                  Validate
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
