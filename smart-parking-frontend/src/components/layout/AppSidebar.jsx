import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart3,
  Car,
  CalendarClock,
  History,
  LayoutDashboard,
  MapPin,
  QrCode,
  Ticket,
  CalendarCheck,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { useAuth } from "@/hooks/useAuth";
import { Separator } from "@/components/ui/separator";
import { sidebarItem, useMotionConfig } from "@/utils/motion";

const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/slots", label: "Parking Slots", icon: MapPin },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/admin/scanner", label: "Ticket Scanner", icon: QrCode },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

const userLinks = [
  { to: "/user/vehicles", label: "My Vehicles", icon: Car },
  { to: "/user/reserve", label: "Reserve a Slot", icon: MapPin },
  { to: "/user/reservations", label: "My Reservations", icon: CalendarClock },
  { to: "/user/book", label: "Book & Pay", icon: QrCode },
  { to: "/user/tickets", label: "My Tickets", icon: Ticket },
  { to: "/user/history", label: "Parking History", icon: History },
];

function NavItem({ to, label, icon: Icon, onNavigate, index }) {
  const { spring, reduce } = useMotionConfig();

  return (
    <motion.div
      variants={reduce ? undefined : sidebarItem}
      transition={{ ...spring, delay: reduce ? 0 : index * 0.04 }}
    >
      <NavLink
        to={to}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            isActive
              ? "text-sidebar-accent-foreground"
              : "text-sidebar-foreground/80 hover:text-sidebar-accent-foreground"
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <motion.span
                layoutId="sidebar-active"
                className="absolute inset-0 rounded-lg bg-sidebar-accent shadow-sm"
                transition={spring}
              />
            )}
            <Icon className="relative z-10 h-4 w-4 shrink-0" />
            <span className="relative z-10">{label}</span>
          </>
        )}
      </NavLink>
    </motion.div>
  );
}

export function AppSidebar({ onNavigate }) {
  const { user, isAdmin } = useAuth();
  const links = isAdmin ? adminLinks : userLinks;
  const { spring, reduce } = useMotionConfig();

  return (
    <motion.div
      className="flex h-full flex-col"
      initial={reduce ? false : { opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="px-3 py-4"
        initial={reduce ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
      >
        <div className="flex items-center gap-2 px-2">
          <motion.div
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"
            whileHover={reduce ? undefined : { scale: 1.05, rotate: 3 }}
            transition={{ duration: 0.2 }}
          >
            <MapPin className="h-5 w-5" />
          </motion.div>
          <div>
            <p className="text-sm font-semibold">Smart Parking</p>
            <p className="text-xs text-muted-foreground">
              {isAdmin ? "Admin Console" : "User Portal"}
            </p>
          </div>
        </div>
      </motion.div>

      <Separator />

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {links.map((link, index) => (
          <NavItem key={link.to} {...link} index={index} onNavigate={onNavigate} />
        ))}
      </nav>

      <motion.div
        className="border-t border-sidebar-border p-4"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <p className="truncate text-sm font-medium">{user?.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        <p className="mt-1 text-xs text-primary">{user?.role?.replace("ROLE_", "")}</p>
      </motion.div>
    </motion.div>
  );
}
