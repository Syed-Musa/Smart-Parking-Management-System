import { motion } from "framer-motion";
import { useMotionConfig } from "@/utils/motion";
import { cn } from "@/utils/cn";

export function MotionStagger({ children, className }) {
  const { reduce, staggerContainer, transition } = useMotionConfig();

  return (
    <motion.div
      className={cn(className)}
      initial="initial"
      animate="animate"
      variants={reduce ? undefined : staggerContainer}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerItem({ children, className, ...props }) {
  const motionProps = useMotionConfig();

  return (
    <motion.div className={cn(className)} {...motionProps.staggerItem} {...props}>
      {children}
    </motion.div>
  );
}
