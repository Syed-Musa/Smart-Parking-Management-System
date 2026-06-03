import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMotionConfig } from "@/utils/motion";
import { cn } from "@/utils/cn";

export function DashboardPageHeader({
  title,
  description,
  onRefresh,
  isRefreshing,
  children,
}) {
  const { reduce, transition } = useMotionConfig();

  return (
    <motion.div
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      initial={reduce ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight lg:text-3xl">{title}</h2>
        <p className="max-w-2xl text-sm text-muted-foreground lg:text-base">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="glass-card border-border/60"
          >
            <RefreshCw
              className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")}
            />
            Refresh
          </Button>
        )}
        {children}
      </div>
    </motion.div>
  );
}
