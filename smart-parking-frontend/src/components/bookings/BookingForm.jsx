import { useState } from "react";
import { CalendarPlus, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InlineAlert } from "@/components/bookings/InlineAlert";
import { formatDateTime } from "@/utils/format";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/utils/cn";

const VEHICLE_TYPES = [
  { value: "CAR", label: "Car" },
  { value: "BIKE", label: "Bike" },
  { value: "AUTO", label: "Auto" },
];

const VEHICLE_PATTERN = /^[A-Z0-9-]+$/;
const SLOT_PATTERN = /^[A-Z0-9_-]+$/;

const initialForm = {
  vehicleNumber: "",
  vehicleType: "CAR",
  slotNumber: "",
  brand: "",
  color: "",
};

function validate(form, availableSlots) {
  const errors = {};
  const vehicle = form.vehicleNumber.trim().toUpperCase();
  const slot = form.slotNumber.trim().toUpperCase();

  if (!vehicle) errors.vehicleNumber = "Vehicle number is required";
  else if (!VEHICLE_PATTERN.test(vehicle)) {
    errors.vehicleNumber = "Use uppercase letters, numbers, and hyphens only";
  }

  if (!slot) errors.slotNumber = "Select or enter a bay number";
  else if (!SLOT_PATTERN.test(slot)) {
    errors.slotNumber = "Invalid bay format (e.g. A1, B-12)";
  } else if (
    availableSlots.length > 0 &&
    !availableSlots.some((s) => s.slotNumber === slot)
  ) {
    errors.slotNumber = "Selected bay is not available";
  }

  if (!form.vehicleType) errors.vehicleType = "Vehicle type is required";
  return errors;
}

export function BookingForm({ availableSlots, onSubmit, isSlotsLoading }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const setField = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: name === "vehicleNumber" || name === "slotNumber"
        ? value.toUpperCase()
        : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    const validation = validate(form, availableSlots);
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await onSubmit({
        vehicleNumber: form.vehicleNumber,
        vehicleType: form.vehicleType,
        slotNumber: form.slotNumber,
        brand: form.brand,
        color: form.color,
      });
      setForm(initialForm);
      setFeedback({
        type: "success",
        title: "Booking confirmed",
        message: `Vehicle ${booking.vehicleNumber} assigned to bay ${booking.slotNumber}.`,
        details: {
          "Booking ID": `#${booking.id}`,
          Status: booking.status,
          Started: formatDateTime(booking.startTime),
        },
      });
    } catch (err) {
      setFeedback({
        type: "error",
        title: "Booking failed",
        message: getApiErrorMessage(err, "Could not create booking"),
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
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <CalendarPlus className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">New booking</CardTitle>
              <CardDescription>
                Assign a vehicle to an available bay
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <InlineAlert {...feedback} onDismiss={() => setFeedback(null)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="vehicleNumber">Vehicle number</Label>
                <Input
                  id="vehicleNumber"
                  value={form.vehicleNumber}
                  onChange={(e) => setField("vehicleNumber", e.target.value)}
                  placeholder="MH12AB1234"
                  className={cn(
                    "font-mono uppercase",
                    errors.vehicleNumber && "border-destructive"
                  )}
                  disabled={isSubmitting}
                />
                {errors.vehicleNumber && (
                  <p className="text-xs text-destructive">{errors.vehicleNumber}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleType">Vehicle type</Label>
                <select
                  id="vehicleType"
                  value={form.vehicleType}
                  onChange={(e) => setField("vehicleType", e.target.value)}
                  disabled={isSubmitting}
                  className="flex h-9 w-full rounded-md border border-input bg-background/80 px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {VEHICLE_TYPES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slotNumber">Parking bay</Label>
                {availableSlots.length > 0 ? (
                  <select
                    id="slotNumber"
                    value={form.slotNumber}
                    onChange={(e) => setField("slotNumber", e.target.value)}
                    disabled={isSubmitting || isSlotsLoading}
                    className={cn(
                      "flex h-9 w-full rounded-md border border-input bg-background/80 px-3 font-mono text-sm focus-visible:ring-2 focus-visible:ring-ring",
                      errors.slotNumber && "border-destructive"
                    )}
                  >
                    <option value="">Select bay</option>
                    {availableSlots.map((slot) => (
                      <option key={slot.id} value={slot.slotNumber}>
                        {slot.slotNumber} · {slot.slotType}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id="slotNumber"
                    value={form.slotNumber}
                    onChange={(e) => setField("slotNumber", e.target.value)}
                    placeholder="A1"
                    className={cn("font-mono uppercase", errors.slotNumber && "border-destructive")}
                    disabled={isSubmitting}
                  />
                )}
                {errors.slotNumber && (
                  <p className="text-xs text-destructive">{errors.slotNumber}</p>
                )}
                {!isSlotsLoading && availableSlots.length === 0 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    No available bays — register slots or process exits first.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">Brand (optional)</Label>
                <Input
                  id="brand"
                  value={form.brand}
                  onChange={(e) => setField("brand", e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="color">Color (optional)</Label>
                <Input
                  id="color"
                  value={form.color}
                  onChange={(e) => setField("color", e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing booking...
                </>
              ) : (
                <>
                  <CalendarPlus className="h-4 w-4" />
                  Create booking
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
