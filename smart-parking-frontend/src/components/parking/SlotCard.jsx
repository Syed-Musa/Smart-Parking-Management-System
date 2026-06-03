import { motion } from "framer-motion";
import { Bike, Car, CircleDot, Truck, Wrench } from "lucide-react";
import { cn } from "@/utils/cn";
import { getSlotStatusConfig, SLOT_STATUS } from "@/utils/slotStatus";
import { useMotionConfig } from "@/utils/motion";

const vehicleIcons = {
  CAR: Car,
  BIKE: Bike,
  AUTO: Truck,
};

export function SlotCard({ slot, onSelect, layout = false }) {
  const config = getSlotStatusConfig(slot.status);
  const { reduce, tap } = useMotionConfig();
  const VehicleIcon =
    slot.status === SLOT_STATUS.MAINTENANCE
      ? Wrench
      : vehicleIcons[slot.slotType] ?? CircleDot;

  return (
    <motion.button
      type="button"
      layout={layout}
      onClick={() => onSelect(slot)}
      className={cn(
        "group relative flex aspect-[4/5] min-h-[96px] w-full flex-col justify-between overflow-hidden rounded-xl border-2 p-2.5 text-left shadow-sm",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        config.cardClass
      )}
      initial={reduce ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
      whileHover={reduce ? undefined : { scale: 1.05, y: -2 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      {...tap}
      aria-label={`Bay ${slot.slotNumber}, ${config.label}`}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          config.glowClass
        )}
      />

      <div className="relative z-10 flex w-full items-center justify-between gap-1">
        <span
          className={cn(
            "truncate text-[10px] font-bold uppercase tracking-wider",
            config.textClass
          )}
        >
          {config.shortLabel}
        </span>
        <span
          className={cn("h-2 w-2 shrink-0 rounded-full ring-2 ring-background/50", config.dotClass)}
          aria-hidden
        />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-1.5 py-1">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg bg-background/60 backdrop-blur-sm",
            config.textClass
          )}
        >
          <VehicleIcon className="h-5 w-5" strokeWidth={2} aria-hidden />
        </div>
        <span className="font-mono text-sm font-bold tracking-tight text-foreground">
          {slot.slotNumber}
        </span>
      </div>

      <p className="relative z-10 truncate text-center text-[10px] text-muted-foreground">
        {slot.vehicleNumber ? (
          <span className="font-medium text-foreground/85">{slot.vehicleNumber}</span>
        ) : (
          <span>{slot.slotType ?? "—"}</span>
        )}
      </p>
    </motion.button>
  );
}
