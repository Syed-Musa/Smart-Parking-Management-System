import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { useMotionConfig } from "@/utils/motion";
import { cn } from "@/utils/cn";

export function AnimatedCard({ children, className, hover = true, ...props }) {
  const { hoverLift, tap, transition } = useMotionConfig();

  return (
    <motion.div
      className={cn("h-full", className)}
      {...(hover ? hoverLift : {})}
      {...tap}
      transition={transition}
      {...props}
    >
      <Card className="h-full overflow-hidden transition-shadow duration-300 hover:shadow-lg">
        {children}
      </Card>
    </motion.div>
  );
}
