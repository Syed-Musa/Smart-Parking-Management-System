import { MapPin, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSlotStatusConfig } from "@/utils/slotStatus";

export function ParkingLotEmpty({ variant, filter, onAddSlot }) {
  if (variant === "no-slots") {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/10 px-6 py-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <MapPin className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-semibold">No parking bays registered</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Add your first bay to activate the live smart parking control map.
        </p>
        {onAddSlot && (
          <Button className="mt-6 gap-2" onClick={onAddSlot}>
            <Plus className="h-4 w-4" />
            Add parking slot
          </Button>
        )}
      </div>
    );
  }

  const config = filter ? getSlotStatusConfig(filter) : null;

  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/10 px-6 py-10 text-center">
      <Search className="mb-3 h-10 w-10 text-muted-foreground/60" />
      <h3 className="font-semibold">No bays match this filter</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {config
          ? `No slots are currently marked as ${config.filterLabel.toLowerCase()}.`
          : "Try another filter tab."}
      </p>
    </div>
  );
}
