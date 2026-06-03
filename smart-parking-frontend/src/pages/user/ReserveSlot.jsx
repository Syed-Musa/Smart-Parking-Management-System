import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { SlotCard } from "@/components/parking/SlotCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMyVehicles } from "@/hooks/useMyVehicles";
import { fetchAllParkingSlots } from "@/services/parkingSlotService";
import { createReservation } from "@/services/reservationService";
import { useApi } from "@/hooks/useApi";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime } from "@/utils/format";
import { emitParkingSync } from "@/utils/parkingSync";
import { SLOT_STATUS } from "@/utils/slotStatus";
import { cn } from "@/utils/cn";
import { defaultDateTimeLocal, parseLocalDateTime } from "@/utils/datetime";

const STEPS = [
  { id: 1, label: "Pick slot" },
  { id: 2, label: "Pick times" },
  { id: 3, label: "Confirm" },
];

export function ReserveSlot() {
  const [step, setStep] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [reservedFrom, setReservedFrom] = useState(() => defaultDateTimeLocal(1));
  const [reservedUntil, setReservedUntil] = useState(() => defaultDateTimeLocal(3));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState(null);
  const [formError, setFormError] = useState(null);

  const { vehicles, isLoading: vehiclesLoading } = useMyVehicles();

  const slotsFetcher = useCallback(async () => {
    const all = await fetchAllParkingSlots();
    return all.filter((slot) => slot.status === SLOT_STATUS.AVAILABLE);
  }, []);

  const { data: availableSlots, isLoading: slotsLoading, error: slotsError } = useApi(
    slotsFetcher,
    { errorMessage: "Failed to load available slots" }
  );

  const slots = useMemo(() => availableSlots ?? [], [availableSlots]);

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setStep(2);
    setFormError(null);
  };

  const validateTimes = () => {
    const from = parseLocalDateTime(reservedFrom);
    const until = parseLocalDateTime(reservedUntil);
    if (!from || !until) {
      return "Enter valid date and time values";
    }
    const now = new Date();
    if (from.getTime() <= now.getTime()) {
      return "Start time must be in the future";
    }
    if (until.getTime() <= from.getTime()) {
      return "End time must be after start time";
    }
    if (!vehicleNumber.trim()) {
      return "Select or enter a vehicle number";
    }
    return null;
  };

  const handleContinueToConfirm = () => {
    const err = validateTimes();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setStep(3);
  };

  const handleConfirm = async () => {
    const err = validateTimes();
    if (err) {
      setFormError(err);
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const reservation = await createReservation({
        slotId: selectedSlot.id,
        vehicleNumber,
        reservedFrom,
        reservedUntil,
      });
      setConfirmedReservation(reservation);
      emitParkingSync();
      toast.success("Slot reserved successfully");
    } catch (error) {
      const message = getApiErrorMessage(error, "Could not create reservation");
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmedReservation) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          title="Reservation confirmed"
          description="Your bay is held until the scheduled window. Show this code at entry."
        />
        <Card className="glass-card mx-auto max-w-lg border-emerald-500/30">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <CardTitle>Bay reserved</CardTitle>
            <CardDescription>
              Slot {confirmedReservation.slotNumber} is marked RESERVED in the facility
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <div className="rounded-xl border border-border/60 bg-muted/30 px-4 py-6">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Reservation code
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tracking-widest text-primary">
                {confirmedReservation.reservationCode}
              </p>
            </div>
            <dl className="grid gap-3 text-left text-sm">
              <div className="flex justify-between gap-4 border-b border-border/40 pb-2">
                <dt className="text-muted-foreground">Vehicle</dt>
                <dd className="font-mono font-medium uppercase">{confirmedReservation.vehicleNumber}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border/40 pb-2">
                <dt className="text-muted-foreground">From</dt>
                <dd>{formatDateTime(confirmedReservation.reservedFrom)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Until</dt>
                <dd>{formatDateTime(confirmedReservation.reservedUntil)}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button asChild variant="outline">
                <Link to="/user/reservations">My reservations</Link>
              </Button>
              <Button
                onClick={() => {
                  setConfirmedReservation(null);
                  setStep(1);
                  setSelectedSlot(null);
                }}
              >
                Reserve another
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Reserve a slot"
        description="Pick an available bay, choose your window, and confirm — no payment required for advance holds."
      />

      <div className="flex flex-wrap items-center gap-2">
        {STEPS.map(({ id, label }) => (
          <div
            key={id}
            className={cn(
              "flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset",
              step === id
                ? "bg-primary/15 text-primary ring-primary/30"
                : step > id
                  ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400"
                  : "bg-muted/50 text-muted-foreground ring-border/60"
            )}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-background/80 text-[10px] font-bold">
              {step > id ? "✓" : id}
            </span>
            {label}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="space-y-4"
          >
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5 text-primary" />
                  Available bays
                </CardTitle>
                <CardDescription>
                  Tap a green bay to select it. Only slots with status AVAILABLE can be reserved.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {slotsLoading ? (
                  <div className="flex justify-center py-16">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : slotsError ? (
                  <p className="py-8 text-center text-destructive">{slotsError}</p>
                ) : slots.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border/60 bg-muted/20 py-12 text-center text-sm text-muted-foreground">
                    No available slots right now. Check back later or try Book &amp; Pay for immediate entry.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {slots.map((slot) => (
                      <SlotCard
                        key={slot.id}
                        slot={{ ...slot, status: SLOT_STATUS.AVAILABLE }}
                        onSelect={handleSlotSelect}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 2 && selectedSlot && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
          >
            <Card className="glass-card mx-auto max-w-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CalendarClock className="h-5 w-5 text-primary" />
                  Bay {selectedSlot.slotNumber}
                </CardTitle>
                <CardDescription>
                  Choose your vehicle and reservation window ({selectedSlot.slotType ?? "Any type"})
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {vehiclesLoading ? (
                  <div className="flex justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : vehicles?.length ? (
                  <div className="space-y-2">
                    <Label htmlFor="vehicle-select">Vehicle</Label>
                    <select
                      id="vehicle-select"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono uppercase ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="">Select plate number</option>
                      {vehicles.map((v) => (
                        <option key={v.vehicleNumber} value={v.vehicleNumber}>
                          {v.vehicleNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-border/60 bg-muted/20 p-4 text-sm text-muted-foreground">
                    No vehicles yet.{" "}
                    <Link to="/user/vehicles" className="font-medium text-primary hover:underline">
                      Add a vehicle
                    </Link>{" "}
                    first.
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="reserved-from">From</Label>
                    <Input
                      id="reserved-from"
                      type="datetime-local"
                      value={reservedFrom}
                      onChange={(e) => setReservedFrom(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reserved-until">Until</Label>
                    <Input
                      id="reserved-until"
                      type="datetime-local"
                      value={reservedUntil}
                      onChange={(e) => setReservedUntil(e.target.value)}
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-sm text-destructive" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button variant="outline" className="gap-2" onClick={() => setStep(1)}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button className="gap-2" onClick={handleContinueToConfirm}>
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 3 && selectedSlot && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
          >
            <Card className="glass-card mx-auto max-w-xl">
              <CardHeader>
                <CardTitle>Confirm reservation</CardTitle>
                <CardDescription>Review details before holding the bay</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="space-y-3 rounded-lg border border-border/50 bg-muted/20 p-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Bay</dt>
                    <dd className="font-mono font-semibold">{selectedSlot.slotNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Vehicle</dt>
                    <dd className="font-mono uppercase">{vehicleNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">From</dt>
                    <dd>{formatDateTime(parseLocalDateTime(reservedFrom)?.toISOString())}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Until</dt>
                    <dd>{formatDateTime(parseLocalDateTime(reservedUntil)?.toISOString())}</dd>
                  </div>
                </dl>

                {formError && (
                  <p className="text-sm text-destructive" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" className="gap-2" onClick={() => setStep(2)}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button className="gap-2" onClick={handleConfirm} disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Reserving…
                      </>
                    ) : (
                      "Confirm reservation"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
