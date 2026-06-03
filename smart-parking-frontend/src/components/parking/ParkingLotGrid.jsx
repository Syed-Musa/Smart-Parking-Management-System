import { AnimatePresence, motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { SlotCard } from "@/components/parking/SlotCard";
import { ParkingLotEmpty } from "@/components/parking/ParkingLotEmpty";
import { cn } from "@/utils/cn";

export function ParkingLotGrid({
  slots,
  allSlotsCount,
  onSlotSelect,
  onAddSlot,
  filterActive,
  className,
  SlotCardComponent = SlotCard,
}) {
  if (allSlotsCount === 0) {
    return <ParkingLotEmpty variant="no-slots" onAddSlot={onAddSlot} />;
  }

  if (!slots.length) {
    return <ParkingLotEmpty variant="no-filter-match" filter={filterActive} />;
  }

  return (
    <section
      className={cn("parking-lot-panel relative overflow-hidden rounded-2xl", className)}
      aria-label="Parking bay grid"
    >
      <div className="parking-lot-watermark pointer-events-none" aria-hidden>
        <MapPin className="h-[min(28vw,220px)] w-[min(28vw,220px)]" strokeWidth={0.75} />
      </div>

      <div className="relative z-10 border-b border-border/40 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:text-xs">
          <span className="h-px max-w-[80px] flex-1 bg-border" />
          Entry lane
          <span className="h-px max-w-[80px] flex-1 bg-border" />
        </div>
      </div>

      <div className="relative z-10 p-3 sm:p-5">
        <motion.div
          layout
          className="grid gap-2.5 sm:gap-3"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))",
          }}
        >
          <AnimatePresence mode="popLayout">
            {slots.map((slot) => (
              <SlotCardComponent
                key={slot.id}
                slot={slot}
                layout
                onSelect={onSlotSelect}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="relative z-10 border-t border-border/40 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:text-xs">
          <span className="h-px max-w-[80px] flex-1 bg-border" />
          Exit lane
          <span className="h-px max-w-[80px] flex-1 bg-border" />
        </div>
      </div>
    </section>
  );
}
