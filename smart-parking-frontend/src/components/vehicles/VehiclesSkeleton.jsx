import { Shimmer } from "@/components/motion/Shimmer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function VehiclesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Shimmer className="h-8 w-48" />
        <Shimmer className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <Card className="glass-card">
          <CardHeader className="space-y-2">
            <Shimmer className="h-5 w-36" />
            <Shimmer className="h-4 w-full max-w-xs" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Shimmer className="h-9 w-full" />
            <Shimmer className="h-9 w-full" />
            <Shimmer className="h-10 w-full rounded-md" />
          </CardContent>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Shimmer key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
