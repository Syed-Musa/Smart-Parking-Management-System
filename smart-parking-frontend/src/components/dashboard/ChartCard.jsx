import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartFadeIn } from "@/components/motion/ChartFadeIn";
import { MotionStaggerItem } from "@/components/motion/MotionStagger";
import { cn } from "@/utils/cn";

export function ChartCard({
  title,
  description,
  children,
  className,
  delay = 0,
  action,
}) {
  return (
    <MotionStaggerItem className={className}>
      <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-md">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold">{title}</CardTitle>
            {description && (
              <CardDescription className="text-xs">{description}</CardDescription>
            )}
          </div>
          {action}
        </CardHeader>
        <CardContent className="pb-4">
          <ChartFadeIn delay={delay}>{children}</ChartFadeIn>
        </CardContent>
      </Card>
    </MotionStaggerItem>
  );
}
