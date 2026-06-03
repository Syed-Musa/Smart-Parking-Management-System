import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InlineFormAlert } from "@/components/parking/InlineFormAlert";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/utils/cn";

const VEHICLE_TYPES = [
  { value: "CAR", label: "Car" },
  { value: "BIKE", label: "Bike" },
  { value: "AUTO", label: "Auto / Rickshaw" },
];

const SLOT_PATTERN = /^[A-Z0-9_-]+$/;

function validateSlotNumber(value) {
  const normalized = value.trim().toUpperCase();
  if (!normalized) return "Slot number is required";
  if (!SLOT_PATTERN.test(normalized)) {
    return "Use uppercase letters, numbers, hyphens, or underscores (e.g. A1, B-12)";
  }
  return null;
}

export function AddSlotModal({ open, onOpenChange, onSubmit }) {
  const [slotNumber, setSlotNumber] = useState("");
  const [slotType, setSlotType] = useState("CAR");
  const [slotError, setSlotError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setSlotNumber("");
    setSlotType("CAR");
    setSlotError(null);
    setSubmitError(null);
  };

  const handleOpenChange = (next) => {
    if (!next) resetForm();
    onOpenChange(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validateSlotNumber(slotNumber);
    if (error) {
      setSlotError(error);
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await onSubmit({
        slotNumber: slotNumber.trim().toUpperCase(),
        slotType,
      });
      toast.success(`Bay ${created.slotNumber} registered`);
      resetForm();
      onOpenChange(false);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, "Could not register slot"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add parking bay</DialogTitle>
          <DialogDescription>
            Register a new slot in the facility. It will appear on the live control map.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InlineFormAlert type="error" message={submitError} />

          <div className="space-y-2">
            <Label htmlFor="slotNumber">Bay number</Label>
            <Input
              id="slotNumber"
              value={slotNumber}
              onChange={(e) => {
                setSlotNumber(e.target.value.toUpperCase());
                setSlotError(null);
              }}
              placeholder="A1"
              className={cn("font-mono uppercase tracking-wider", slotError && "border-destructive")}
              disabled={isSubmitting}
              autoComplete="off"
              aria-invalid={Boolean(slotError)}
              aria-describedby={slotError ? "slotNumber-error" : undefined}
            />
            {slotError && (
              <p id="slotNumber-error" role="alert" className="text-xs text-destructive">
                {slotError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="slotType">Vehicle type</Label>
            <select
              id="slotType"
              value={slotType}
              onChange={(e) => setSlotType(e.target.value)}
              disabled={isSubmitting}
              className="flex h-9 w-full rounded-md border border-input bg-background/80 px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {VEHICLE_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add bay
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
