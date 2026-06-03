import { motion } from "framer-motion";
import { chartFade, useMotionConfig } from "@/utils/motion";
import { cn } from "@/utils/cn";

export function ChartFadeIn({ children, className, delay = 0 }) {
  const { reduce, transition } = useMotionConfig();

  return (
    <motion.div
      className={cn("w-full", className)}
      initial={reduce ? false : "initial"}
      animate={reduce ? undefined : "animate"}
      variants={reduce ? undefined : chartFade}
      transition={{
        ...transition,
        delay: reduce ? 0 : delay / 1000,
      }}
    >
      {children}
    </motion.div>
  );
}
