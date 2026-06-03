import { Shield, User } from "lucide-react";
import { ROLE_IDS } from "@/utils/constants";
import { cn } from "@/utils/cn";

const options = [
  {
    id: ROLE_IDS.USER,
    title: "Driver / User",
    description: "Book parking, manage vehicles and tickets",
    icon: User,
  },
  {
    id: ROLE_IDS.ADMIN,
    title: "Administrator",
    description: "Manage slots, bookings, and analytics",
    icon: Shield,
  },
];

export function RoleSelector({ value, onChange, error }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground/90">
        Account type <span className="text-destructive">*</span>
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map(({ id, title, description, icon: Icon }) => {
          const selected = Number(value) === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={cn(
                "auth-role-card flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
                selected
                  ? "border-primary bg-primary/10 shadow-[0_0_24px_-6px] shadow-primary/30"
                  : "border-border/60 bg-background/40 hover:border-primary/40 hover:bg-primary/5"
              )}
            >
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                  selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
              </div>
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="auth-shake text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
