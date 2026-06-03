import { Loader2, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export function PaymentButton({
  onClick,
  isLoading,
  disabled,
  label = "Pay with Razorpay",
  className,
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className={cn(
        "w-full gap-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md hover:from-indigo-600 hover:to-violet-600",
        className
      )}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <CreditCard className="h-4 w-4" />
      )}
      {isLoading ? "Opening checkout…" : label}
    </Button>
  );
}
