import { cn } from "@/utils/cn";

export function AuthGlassCard({ children, className, delay = 0 }) {
  return (
    <div
      className={cn("auth-fade-up w-full", className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="auth-glass-ring rounded-2xl p-[1px]">
        <div className="auth-glass-panel rounded-2xl">{children}</div>
      </div>
    </div>
  );
}
