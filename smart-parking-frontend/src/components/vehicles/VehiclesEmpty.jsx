import { motion } from "framer-motion";
import { Car } from "lucide-react";

export function VehiclesEmpty() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/10 px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Car className="h-8 w-8" aria-hidden />
      </div>
      <h3 className="text-lg font-semibold">No vehicles registered yet</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Use the form to register your first vehicle. It will appear here once
        saved to your account.
      </p>
    </motion.div>
  );
}
