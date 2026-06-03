import { Outlet, Link, useLocation } from "react-router-dom";
import { MapPin, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const highlights = [
  "JWT-secured sessions",
  "Role-based dashboards",
  "Real-time slot monitoring",
  "Digital QR tickets",
];

export function AuthLayout() {
  const location = useLocation();
  const isRegister = location.pathname === "/register";

  return (
    <div className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
      <div className="auth-orb auth-orb-1" />
      <div className="auth-orb auth-orb-2" />

      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div className="auth-pulse-glow pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative z-10 flex items-center gap-2 text-primary-foreground">
          <MapPin className="h-6 w-6" />
          <span className="text-lg font-semibold tracking-tight">Smart Parking Management System</span>
        </div>

        <div className="relative z-10 space-y-6 text-primary-foreground">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
             Final Year Project
          </div>
          <h2 className="max-w-md text-3xl font-bold leading-tight lg:text-4xl">
            {isRegister
              ? "Start managing parking smarter today."
              : "Welcome back to your command center."}
          </h2>
          <p className="max-w-sm text-primary-foreground/80">
            Enterprise-grade access for administrators and drivers — built on
            Spring Boot with a modern React dashboard.
          </p>
          <ul className="space-y-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-sm text-primary-foreground/90"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>



        

        <p className="relative z-10 text-sm text-primary-foreground/60">
          Final Year Project 
        </p>
      </div>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between p-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold lg:hidden"
          >
            <MapPin className="h-4 w-4 text-primary" />
            Smart Parking Management System
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6">
          <div
            key={location.pathname}
            className="w-full max-w-lg"
          >
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
