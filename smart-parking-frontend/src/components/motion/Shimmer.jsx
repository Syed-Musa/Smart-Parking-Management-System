import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { useMotionConfig } from "@/utils/motion";

export function Shimmer({ className }) {
  const { reduce } = useMotionConfig();

  if (reduce) {
    return <div className={cn("rounded-md bg-muted/50", className)} aria-hidden />;
  }

  return (
    <motion.div
      className={cn("shimmer rounded-md", className)}
      aria-hidden
      initial={{ opacity: 0.5 }}
      animate={{ opacity: [0.5, 0.8, 0.5] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}
