import { formatINR } from "@/utils/format";
import { cn } from "@/utils/cn";

function Row({ label, value, highlight }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <dt className={cn("text-muted-foreground", highlight && "font-medium text-foreground")}>
        {label}
      </dt>
      <dd className={cn("font-medium tabular-nums", highlight && "text-primary font-bold")}>
        {value}
      </dd>
    </div>
  );
}

export function FeeBreakdown({ breakdown, amount, vehicleType, className }) {
  if (!breakdown && amount == null) return null;

  const category =
    breakdown?.vehicleCategory ??
    (vehicleType === "BIKE"
      ? "Motorcycle"
      : vehicleType === "AUTO"
        ? "Truck"
        : "Car");

  return (
    <div
      className={cn(
        "rounded-xl border border-border/50 bg-muted/15 p-4 space-y-2.5",
        className
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Fee breakdown · {category}
      </p>
      {breakdown ? (
        <>
          <Row
            label="First 30 min"
            value={formatINR(breakdown.firstThirtyMinutesRate)}
          />
          <Row label="Up to 1 hour" value={formatINR(breakdown.upToOneHourRate)} />
          {breakdown.additionalHours > 0 && (
            <Row
              label={`+${breakdown.additionalHours} hr @ ${formatINR(breakdown.additionalHourRate)}/hr`}
              value={formatINR(breakdown.additionalCharge)}
            />
          )}
          <p className="text-xs text-muted-foreground italic">{breakdown.pricingNote}</p>
        </>
      ) : null}
      <Row
        label="Total parking fee"
        value={formatINR(breakdown?.totalAmount ?? amount ?? 0)}
        highlight
      />
    </div>
  );
}
