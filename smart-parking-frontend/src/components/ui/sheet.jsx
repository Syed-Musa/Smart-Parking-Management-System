import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { EASE_OUT, DURATION } from "@/utils/motion";
import { cn } from "@/utils/cn";

function Sheet({ ...props }) {
  return <SheetPrimitive.Root {...props} />;
}

function SheetTrigger({ ...props }) {
  return <SheetPrimitive.Trigger {...props} />;
}

function SheetClose({ ...props }) {
  return <SheetPrimitive.Close {...props} />;
}

function SheetPortal({ ...props }) {
  return <SheetPrimitive.Portal {...props} />;
}

function SheetOverlay({ className, ...props }) {
  const reduceMotion = useReducedMotion();

  return (
    <SheetPrimitive.Overlay asChild {...props}>
      <motion.div
        className={cn(
          "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm",
          className
        )}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: DURATION.normal }}
      />
    </SheetPrimitive.Overlay>
  );
}

const slideVariants = {
  left: { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } },
  right: { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } },
};

const SheetContent = React.forwardRef(
  ({ className, children, side = "left", ...props }, ref) => {
    const reduceMotion = useReducedMotion();
    const slide = slideVariants[side] ?? slideVariants.left;

    return (
      <SheetPortal>
        <SheetOverlay />
        <SheetPrimitive.Content ref={ref} asChild {...props}>
          <motion.div
            className={cn(
              "fixed z-50 flex h-full w-72 flex-col gap-4 bg-sidebar p-6 shadow-lg",
              side === "left" && "inset-y-0 left-0 border-r border-sidebar-border",
              side === "right" && "inset-y-0 right-0 border-l border-sidebar-border",
              className
            )}
            initial={reduceMotion ? false : slide.initial}
            animate={slide.animate}
            exit={reduceMotion ? undefined : slide.exit}
            transition={{ duration: DURATION.slow, ease: EASE_OUT }}
          >
            {children}
            <SheetPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </SheetPrimitive.Close>
          </motion.div>
        </SheetPrimitive.Content>
      </SheetPortal>
    );
  }
);
SheetContent.displayName = SheetPrimitive.Content.displayName;

export { Sheet, SheetTrigger, SheetClose, SheetContent };
