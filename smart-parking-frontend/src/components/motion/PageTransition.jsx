import { motion } from "framer-motion";
import { useMotionConfig } from "@/utils/motion";

export function PageTransition({ children, className }) {
  const { page, reduce } = useMotionConfig();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : page.initial}
      animate={page.animate}
      exit={reduce ? undefined : page.exit}
      transition={page.transition}
    >
      {children}
    </motion.div>
  );
}
