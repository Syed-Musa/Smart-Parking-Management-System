import { Card, CardContent } from "@/components/ui/card";
import { Shimmer } from "@/components/motion/Shimmer";
import { MotionStagger, MotionStaggerItem } from "@/components/motion/MotionStagger";

export function DashboardSkeleton() {
  return (
    <MotionStagger className="space-y-6">
      <MotionStaggerItem className="space-y-2">
        <Shimmer className="h-8 w-64" />
        <Shimmer className="h-4 w-96 max-w-full" />
      </MotionStaggerItem>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <MotionStaggerItem key={i}>
            <Card>
              <CardContent className="space-y-3 p-5">
                <Shimmer className="h-4 w-24" />
                <Shimmer className="h-9 w-20" />
              </CardContent>
            </Card>
          </MotionStaggerItem>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <MotionStaggerItem className="lg:col-span-1">
          <Shimmer className="h-[320px] w-full" />
        </MotionStaggerItem>
        <MotionStaggerItem className="lg:col-span-2">
          <Shimmer className="h-[320px] w-full" />
        </MotionStaggerItem>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MotionStaggerItem>
          <Shimmer className="h-[320px] w-full" />
        </MotionStaggerItem>
        <MotionStaggerItem>
          <Shimmer className="h-[320px] w-full" />
        </MotionStaggerItem>
      </div>
    </MotionStagger>
  );
}
