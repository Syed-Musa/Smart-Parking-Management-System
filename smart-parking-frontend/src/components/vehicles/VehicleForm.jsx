import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InlineFormAlert } from "@/components/parking/InlineFormAlert";
import { VEHICLE_TYPES } from "@/utils/vehicleTypes";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/utils/cn";

const VEHICLE_PATTERN = /^[A-Z0-9-]+$/;

const initialForm = {
  vehicleNumber: "",
  vehicleType: "CAR",
};

export function VehicleForm({ onSubmit, isLoading: externalLoading }) {
  const [form, setForm] = useState(initialForm);
  const [fieldError, setFieldError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isBusy = isSubmitting || externalLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const normalized = form.vehicleNumber.trim().toUpperCase();
    if (!normalized) {
      setFieldError("Vehicle number is required");
      return;
    }
    if (!VEHICLE_PATTERN.test(normalized)) {
      setFieldError("Use uppercase letters, numbers, and hyphens only");
      return;
    }
    setFieldError(null);

    setIsSubmitting(true);
    try {
      const vehicle = await onSubmit({
        vehicleNumber: normalized,
        vehicleType: form.vehicleType,
      });
      setForm(initialForm);
      setFeedback({
        type: "success",
        message: `Vehicle ${vehicle.vehicleNumber} registered successfully.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: getApiErrorMessage(err, "Could not register vehicle"),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="glass-card h-full border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg">Register vehicle</CardTitle>
          <CardDescription>
            Add a vehicle to your account for faster parking and ticket entry.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <InlineFormAlert type={feedback?.type} message={feedback?.message} />

            <div className="space-y-2">
              <Label htmlFor="vehicleNumber">Vehicle number</Label>
              <Input
                id="vehicleNumber"
                value={form.vehicleNumber}
                onChange={(e) => {
                  setForm((prev) => ({
                    ...prev,
                    vehicleNumber: e.target.value.toUpperCase(),
                  }));
                  setFieldError(null);
                  if (feedback?.type === "error") setFeedback(null);
                }}
                placeholder="KL07AB1234"
                className={cn(
                  "font-mono uppercase tracking-wide",
                  fieldError && "border-destructive"
                )}
                disabled={isBusy}
                autoComplete="off"
              />
              {fieldError && (
                <p className="text-xs text-destructive" role="alert">
                  {fieldError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleType">Vehicle type</Label>
              <select
                id="vehicleType"
                value={form.vehicleType}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, vehicleType: e.target.value }))
                }
                disabled={isBusy}
                className="flex h-9 w-full rounded-md border border-input bg-background/80 px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {VEHICLE_TYPES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <Button type="submit" className="w-full gap-2" disabled={isBusy}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Register vehicle
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
