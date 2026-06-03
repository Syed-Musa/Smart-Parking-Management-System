import { Shimmer } from "@/components/motion/Shimmer";
import { MotionStagger, MotionStaggerItem } from "@/components/motion/MotionStagger";
import { Card, CardContent } from "@/components/ui/card";

export function ParkingSlotsSkeleton() {
  return (
    <MotionStagger className="space-y-6">
      <MotionStaggerItem className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Shimmer className="h-8 w-56" />
          <Shimmer className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Shimmer className="h-9 w-28" />
          <Shimmer className="h-9 w-32" />
        </div>
      </MotionStaggerItem>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <MotionStaggerItem key={i}>
            <Card>
              <CardContent className="p-4">
                <Shimmer className="mb-2 h-3 w-16" />
                <Shimmer className="h-8 w-12" />
              </CardContent>
            </Card>
          </MotionStaggerItem>
        ))}
      </div>

      <Shimmer className="h-10 w-full max-w-2xl rounded-lg" />

      <MotionStaggerItem>
        <Shimmer className="min-h-[400px] w-full rounded-2xl" />
      </MotionStaggerItem>
    </MotionStagger>
  );
}
