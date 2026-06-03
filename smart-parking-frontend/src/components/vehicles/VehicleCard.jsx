import { motion } from "framer-motion";
import { BadgeCheck, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getVehicleTypeIcon, getVehicleTypeLabel } from "@/utils/vehicleTypes";
import { formatDateTime } from "@/utils/format";
import { cn } from "@/utils/cn";
import { useMotionConfig } from "@/utils/motion";

const typeAccent = {
  CAR: "border-primary/30 bg-primary/5",
  BIKE: "border-emerald-500/30 bg-emerald-500/5",
  AUTO: "border-amber-500/30 bg-amber-500/5",
};

const iconAccent = {
  CAR: "bg-primary/15 text-primary",
  BIKE: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  AUTO: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
};

export function VehicleCard({ vehicle, index = 0 }) {
  const { reduce } = useMotionConfig();
  const Icon = getVehicleTypeIcon(vehicle.vehicleType);
  const accent = typeAccent[vehicle.vehicleType] ?? typeAccent.CAR;
  const iconClass = iconAccent[vehicle.vehicleType] ?? iconAccent.CAR;

  return (
    <motion.div
      layout
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { y: -4 }}
    >
      <Card
        className={cn(
          "glass-card overflow-hidden border-2 transition-shadow hover:shadow-lg",
          accent
        )}
      >
        <CardContent className="p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                iconClass
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={2} aria-hidden />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-400">
              <BadgeCheck className="h-3 w-3" aria-hidden />
              Registered
            </span>
          </div>

          <p className="font-mono text-xl font-bold tracking-tight">
            {vehicle.vehicleNumber}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {getVehicleTypeLabel(vehicle.vehicleType)}
          </p>

          <div className="mt-4 flex items-center gap-2 border-t border-border/50 pt-4 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>
              {vehicle.registeredAt
                ? formatDateTime(vehicle.registeredAt)
                : "Registration date unavailable"}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
