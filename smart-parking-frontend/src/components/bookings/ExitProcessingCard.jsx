import { useState } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InlineAlert } from "@/components/bookings/InlineAlert";
import { formatINR, formatDateTime } from "@/utils/format";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/utils/cn";

const VEHICLE_PATTERN = /^[A-Z0-9-]+$/;

export function ExitProcessingCard({ onSubmit }) {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    const normalized = vehicleNumber.trim().toUpperCase();

    if (!normalized) {
      setError("Vehicle number is required");
      return;
    }
    if (!VEHICLE_PATTERN.test(normalized)) {
      setError("Use uppercase letters, numbers, and hyphens only");
      return;
    }
    setError("");

    setIsSubmitting(true);
    try {
      const booking = await onSubmit(normalized);
      setVehicleNumber("");
      setFeedback({
        type: "success",
        title: "Exit processed",
        message: `Payment collected for ${booking.vehicleNumber}. Bay released.`,
        details: {
          "Booking ID": `#${booking.id}`,
          Amount: formatINR(booking.amount),
          "Checked out": formatDateTime(booking.endTime),
          Duration: booking.startTime
            ? `${formatDateTime(booking.startTime)} → ${formatDateTime(booking.endTime)}`
            : "—",
        },
      });
    } catch (err) {
      setFeedback({
        type: "error",
        title: "Exit failed",
        message: getApiErrorMessage(err, "Could not process exit"),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="glass-card h-full border-amber-500/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Process exit</CardTitle>
              <CardDescription>
                End session and calculate parking fee
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <InlineAlert {...feedback} onDismiss={() => setFeedback(null)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="exitVehicleNumber">Vehicle number</Label>
              <Input
                id="exitVehicleNumber"
                value={vehicleNumber}
                onChange={(e) => {
                  setVehicleNumber(e.target.value.toUpperCase());
                  setError("");
                }}
                placeholder="MH12AB1234"
                className={cn(
                  "font-mono uppercase",
                  error && "border-destructive"
                )}
                disabled={isSubmitting}
              />
              {error && <p className="text-xs text-destructive">{error}</p>}
              <p className="text-xs text-muted-foreground">
                Rates: Car ₹50/hr · Auto ₹40/hr · Bike ₹20/hr (min 1 hour)
              </p>
            </div>

            <Button
              type="submit"
              variant="secondary"
              className="w-full gap-2 border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing exit...
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" />
                  Process exit & collect fee
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
