import { Shimmer } from "@/components/motion/Shimmer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function FormSkeleton() {
  return (
    <Card className="glass-card">
      <CardHeader className="space-y-3">
        <div className="flex gap-3">
          <Shimmer className="h-10 w-10 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Shimmer className="h-5 w-32" />
            <Shimmer className="h-4 w-48" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Shimmer className="h-9 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Shimmer className="h-9 w-full" />
          <Shimmer className="h-9 w-full" />
          <Shimmer className="h-9 w-full" />
          <Shimmer className="h-9 w-full" />
        </div>
        <Shimmer className="h-10 w-full rounded-md" />
      </CardContent>
    </Card>
  );
}

function TableSkeleton() {
  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader>
        <div className="flex gap-3">
          <Shimmer className="h-10 w-10 rounded-lg" />
          <div className="space-y-2">
            <Shimmer className="h-5 w-40" />
            <Shimmer className="h-4 w-56" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-0">
        {Array.from({ length: 5 }).map((_, i) => (
          <Shimmer key={i} className="h-10 w-full rounded-md" />
        ))}
      </CardContent>
    </Card>
  );
}

export function BookingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Shimmer className="h-8 w-56" />
          <Shimmer className="h-4 w-72" />
        </div>
        <Shimmer className="h-9 w-28 rounded-md" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <FormSkeleton />
        <FormSkeleton />
      </div>
      <TableSkeleton />
    </div>
  );
}
