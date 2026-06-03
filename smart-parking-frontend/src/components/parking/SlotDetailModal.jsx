import { Calendar, Car, Hash, MapPin, Tag } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { getSlotStatusConfig, SLOT_STATUS } from "@/utils/slotStatus";
import { formatDateTime } from "@/utils/format";
import { cn } from "@/utils/cn";

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/50">
        <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-medium">{value ?? "—"}</p>
      </div>
    </div>
  );
}

const statusMessages = {
  [SLOT_STATUS.AVAILABLE]: {
    className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    text: "This bay is open and ready for a new booking.",
  },
  [SLOT_STATUS.RESERVED]: {
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    text: "Reserved for an upcoming session — not yet occupied.",
  },
  [SLOT_STATUS.OCCUPIED]: {
    className: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
    text: "Vehicle currently parked — validate exit via booking or ticket flow.",
  },
  [SLOT_STATUS.MAINTENANCE]: {
    className: "bg-slate-500/10 text-slate-700 dark:text-slate-400",
    text: "Bay is under maintenance and unavailable for parking.",
  },
};

export function SlotDetailModal({ slot, open, onOpenChange }) {
  if (!slot) return null;

  const config = getSlotStatusConfig(slot.status);
  const message = statusMessages[slot.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" aria-describedby="slot-detail-desc">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-xl border-2 border-current/20 bg-background/50",
                config.textClass
              )}
            >
              <MapPin className="h-6 w-6" aria-hidden />
            </div>
            <div>
              <DialogTitle className="font-mono text-xl">
                Bay {slot.slotNumber}
              </DialogTitle>
              <DialogDescription id="slot-detail-desc">
                {config.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <span
          className={cn(
            "inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ring-1 ring-inset",
            config.badgeClass
          )}
        >
          <span
            className={cn("mr-2 h-2 w-2 rounded-full", config.dotClass)}
            aria-hidden
          />
          {config.label}
        </span>

        <Separator />

        <div className="grid gap-4">
          <DetailRow icon={Hash} label="Slot ID" value={`#${slot.id}`} />
          <DetailRow icon={Tag} label="Bay type" value={slot.slotType} />
          {slot.vehicleNumber && (
            <DetailRow icon={Car} label="Parked vehicle" value={slot.vehicleNumber} />
          )}
          {slot.vehicleType && (
            <DetailRow icon={Car} label="Vehicle class" value={slot.vehicleType} />
          )}
          {slot.bookedSince && (
            <DetailRow
              icon={Calendar}
              label="Session started"
              value={formatDateTime(slot.bookedSince)}
            />
          )}
          {slot.bookingId && (
            <DetailRow
              icon={Hash}
              label="Booking reference"
              value={`BK-${slot.bookingId}`}
            />
          )}
        </div>

        {message && (
          <p className={cn("rounded-lg px-3 py-2.5 text-center text-sm", message.className)}>
            {message.text}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
