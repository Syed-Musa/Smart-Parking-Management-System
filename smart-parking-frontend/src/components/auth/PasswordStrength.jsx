import { Check, X } from "lucide-react";
import { getPasswordChecks } from "@/utils/validation";
import { cn } from "@/utils/cn";

export function PasswordStrength({ password }) {
  const checks = getPasswordChecks(password);
  const metCount = checks.filter((c) => c.met).length;

  return (
    <div className="space-y-2 rounded-lg border border-border/50 bg-muted/30 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Password strength</span>
        <span
          className={cn(
            "font-medium",
            metCount === checks.length ? "text-accent" : "text-muted-foreground"
          )}
        >
          {metCount}/{checks.length}
        </span>
      </div>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {checks.map((check) => (
          <li
            key={check.id}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              check.met ? "text-accent" : "text-muted-foreground"
            )}
          >
            {check.met ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <X className="h-3.5 w-3.5 shrink-0 opacity-50" />
            )}
            {check.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
