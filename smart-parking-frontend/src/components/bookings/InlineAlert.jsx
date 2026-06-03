import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { useMotionConfig } from "@/utils/motion";

export function InlineAlert({ type, title, message, details, onDismiss }) {
  const { reduce, transition } = useMotionConfig();
  const isSuccess = type === "success";

  return (
    <AnimatePresence>
      {(title || message) && (
        <motion.div
          role="alert"
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, height: 0 }}
          transition={transition}
          className={cn(
            "relative rounded-lg border p-4 pr-10",
            isSuccess
              ? "border-emerald-500/40 bg-emerald-500/10"
              : "border-destructive/40 bg-destructive/5"
          )}
        >
          <div className="flex gap-3">
            {isSuccess ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
            )}
            <div className="min-w-0 flex-1 space-y-1">
              {title && (
                <p
                  className={cn(
                    "text-sm font-semibold",
                    isSuccess
                      ? "text-emerald-800 dark:text-emerald-300"
                      : "text-destructive"
                  )}
                >
                  {title}
                </p>
              )}
              {message && (
                <p className="text-sm text-muted-foreground">{message}</p>
              )}
              {details && (
                <dl className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                  {Object.entries(details).map(([key, value]) => (
                    <div key={key} className="flex gap-1">
                      <dt className="text-muted-foreground">{key}:</dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          {onDismiss && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1 h-7 w-7"
              onClick={onDismiss}
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
