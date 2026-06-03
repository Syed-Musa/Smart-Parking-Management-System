import { useState } from "react";
import { Car, Loader2, MapPin, QrCode } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InlineFormAlert } from "@/components/parking/InlineFormAlert";
import {
  normalizeVehicleNumber,
  validateVehicleNumber,
} from "@/utils/ticketValidation";
import { cn } from "@/utils/cn";

export function TicketIssueForm({
  onSubmit,
  isLoading,
  error,
  className,
}) {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [fieldError, setFieldError] = useState(null);

  const handleChange = (e) => {
    setVehicleNumber(normalizeVehicleNumber(e.target.value));
    if (fieldError) setFieldError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateVehicleNumber(vehicleNumber);
    if (validationError) {
      setFieldError(validationError);
      return;
    }
    setFieldError(null);
    await onSubmit(vehicleNumber);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Card className={cn("terminal-panel glass-card border-primary/20", className)}>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Entry terminal</CardTitle>
              <CardDescription>
                Assigns an available bay, issues QR pass, and marks slot occupied
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <InlineFormAlert type="error" message={error} />

            <div className="space-y-2">
              <Label htmlFor="ticketVehicleNumber">Vehicle number</Label>
              <Input
                id="ticketVehicleNumber"
                placeholder="KL07AB1234"
                value={vehicleNumber}
                onChange={handleChange}
                disabled={isLoading}
                className={cn(
                  "font-mono text-lg uppercase tracking-wider",
                  fieldError && "border-destructive"
                )}
                autoComplete="off"
                autoFocus
              />
              {fieldError && (
                <p className="text-xs font-medium text-destructive">{fieldError}</p>
              )}
            </div>

            <ul className="space-y-1.5 rounded-lg border border-border/50 bg-muted/20 px-3 py-2.5 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                Auto-assigns next available parking bay
              </li>
              <li className="flex items-center gap-2">
                <QrCode className="h-3.5 w-3.5 shrink-0 text-primary" />
                QR encodes ticket ID only — scan at exit gate
              </li>
            </ul>

            <Button type="submit" className="h-11 w-full text-base" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Assigning bay & issuing ticket...
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4" />
                  Issue parking pass
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
