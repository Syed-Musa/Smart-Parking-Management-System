import { Shimmer } from "@/components/motion/Shimmer";
import { MotionStagger, MotionStaggerItem } from "@/components/motion/MotionStagger";
import { Card, CardContent } from "@/components/ui/card";

export function ParkingHistorySkeleton() {
  return (
    <MotionStagger className="space-y-6">
      <MotionStaggerItem className="space-y-2">
        <Shimmer className="h-8 w-52" />
        <Shimmer className="h-4 w-80 max-w-full" />
      </MotionStaggerItem>

      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <MotionStaggerItem key={i}>
            <Card>
              <CardContent className="p-4">
                <Shimmer className="mb-2 h-3 w-24" />
                <Shimmer className="h-8 w-16" />
              </CardContent>
            </Card>
          </MotionStaggerItem>
        ))}
      </div>

      <MotionStaggerItem>
        <Shimmer className="min-h-[360px] w-full rounded-2xl" />
      </MotionStaggerItem>
    </MotionStagger>
  );
}
