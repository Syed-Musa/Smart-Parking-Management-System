import { cn } from "@/utils/cn";
import { Label } from "@/components/ui/label";

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  children,
  className,
}) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id} className="text-foreground/90">
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      {children({ errorId, hintId, hasError: Boolean(error) })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="auth-shake text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
