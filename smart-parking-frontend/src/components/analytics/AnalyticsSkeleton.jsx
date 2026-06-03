import { Shimmer } from "@/components/motion/Shimmer";
import { MotionStagger, MotionStaggerItem } from "@/components/motion/MotionStagger";
import { Card, CardContent } from "@/components/ui/card";

export function AnalyticsSkeleton() {
  return (
    <MotionStagger className="space-y-6">
      <MotionStaggerItem className="flex flex-col gap-4 sm:flex-row sm:justify-between">
        <div className="space-y-2">
          <Shimmer className="h-8 w-48" />
          <Shimmer className="h-4 w-96 max-w-full" />
        </div>
        <Shimmer className="h-9 w-28" />
      </MotionStaggerItem>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: 7 }).map((_, i) => (
          <MotionStaggerItem key={i}>
            <Card>
              <CardContent className="p-5">
                <Shimmer className="mb-2 h-3 w-20" />
                <Shimmer className="h-8 w-16" />
              </CardContent>
            </Card>
          </MotionStaggerItem>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <MotionStaggerItem className="lg:col-span-2">
          <Shimmer className="h-[340px] w-full rounded-xl" />
        </MotionStaggerItem>
        <MotionStaggerItem>
          <Shimmer className="h-[340px] w-full rounded-xl" />
        </MotionStaggerItem>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <MotionStaggerItem className="lg:col-span-2">
          <Shimmer className="h-[340px] w-full rounded-xl" />
        </MotionStaggerItem>
        <MotionStaggerItem>
          <Shimmer className="h-[340px] w-full rounded-xl" />
        </MotionStaggerItem>
      </div>

      <MotionStaggerItem>
        <Shimmer className="h-[320px] w-full rounded-xl" />
      </MotionStaggerItem>
    </MotionStagger>
  );
}
