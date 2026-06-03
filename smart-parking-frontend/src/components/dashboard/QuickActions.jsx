import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarPlus,
  MapPin,
  QrCode,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MotionStaggerItem } from "@/components/motion/MotionStagger";
import { useMotionConfig } from "@/utils/motion";
import { cn } from "@/utils/cn";

const actions = [
  {
    to: "/admin/slots",
    label: "Add parking slot",
    description: "Register new bays in the system",
    icon: MapPin,
    color: "text-primary bg-primary/15",
  },
  {
    to: "/admin/bookings",
    label: "New booking",
    description: "Assign a vehicle to a slot",
    icon: CalendarPlus,
    color: "text-violet-600 bg-violet-500/15 dark:text-violet-400",
  },
  {
    to: "/admin/scanner",
    label: "Scan ticket",
    description: "Validate QR entry or exit",
    icon: QrCode,
    color: "text-accent bg-accent/15",
  },
  {
    to: "/admin/analytics",
    label: "View analytics",
    description: "Deep dive into occupancy trends",
    icon: BarChart3,
    color: "text-amber-600 bg-amber-500/15 dark:text-amber-400",
  },
];

function QuickActionLink({ to, label, description, icon: Icon, color }) {
  const { reduce, tap } = useMotionConfig();

  return (
    <motion.div whileHover={reduce ? undefined : { x: 2 }} {...tap}>
      <Link
        to={to}
        className="group flex items-center gap-3 rounded-xl border border-border/50 bg-muted/10 p-3 transition-colors duration-200 hover:border-primary/40 hover:bg-primary/5 hover:shadow-md"
      >
        <motion.div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            color
          )}
          whileHover={reduce ? undefined : { scale: 1.08, rotate: 3 }}
          transition={{ duration: 0.2 }}
        >
          <Icon className="h-5 w-5" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{label}</p>
          <p className="truncate text-xs text-muted-foreground">{description}</p>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>
    </motion.div>
  );
}

export function QuickActions() {
  return (
    <MotionStaggerItem>
      <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2">
          {actions.map((action) => (
            <QuickActionLink key={action.to} {...action} />
          ))}
        </CardContent>
      </Card>
    </MotionStaggerItem>
  );
}
