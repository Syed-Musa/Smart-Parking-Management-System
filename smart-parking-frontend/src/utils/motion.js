import { useReducedMotion } from "framer-motion";

/** Smooth ease-out curve for professional UI motion */
export const EASE_OUT = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
};

export const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

export const staggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
};

export const chartFade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

export const sidebarItem = {
  initial: { opacity: 0, x: -8 },
  animate: { opacity: 1, x: 0 },
};

/**
 * Returns motion props respecting prefers-reduced-motion.
 */
export function useMotionConfig() {
  const reduce = useReducedMotion();

  const transition = reduce
    ? { duration: 0 }
    : { duration: DURATION.normal, ease: EASE_OUT };

  const spring = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 400, damping: 32 };

  return {
    reduce,
    transition,
    spring,
    page: reduce
      ? { initial: false, animate: {}, transition: { duration: 0 } }
      : {
          initial: pageTransition.initial,
          animate: pageTransition.animate,
          exit: pageTransition.exit,
          transition,
        },
    hoverLift: reduce ? {} : { whileHover: { y: -2 }, transition: { duration: 0.2 } },
    hoverScale: reduce ? {} : { whileHover: { scale: 1.02 }, transition: { duration: 0.2 } },
    tap: reduce ? {} : { whileTap: { scale: 0.98 } },
    staggerContainer: reduce ? {} : staggerContainer,
    staggerItem: reduce
      ? {}
      : { variants: staggerItem, transition: { duration: DURATION.slow, ease: EASE_OUT } },
    chart: reduce
      ? {}
      : {
          variants: chartFade,
          transition: { duration: DURATION.slow, ease: EASE_OUT },
        },
  };
}
