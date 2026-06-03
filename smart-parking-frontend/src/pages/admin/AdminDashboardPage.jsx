import {
  AlertCircle,
  Car,
  CircleParking,
  IndianRupee,
  LayoutGrid,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { OccupancyChart } from "@/components/dashboard/OccupancyChart";
import { WeeklyTrafficChart } from "@/components/dashboard/WeeklyTrafficChart";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { RecentActivityTable } from "@/components/dashboard/RecentActivityTable";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { useDashboardData } from "@/hooks/useDashboardData";
import { MotionStagger } from "@/components/motion/MotionStagger";
import { formatINR, formatNumber } from "@/utils/format";

export function AdminDashboardPage() {
  const { metrics, isLoading, isValidating, error, refresh } = useDashboardData();

  const handleRefresh = async () => {
    try {
      await refresh();
      toast.success("Dashboard synced with server");
    } catch {
      toast.error("Could not refresh dashboard");
    }
  };

  if (isLoading && !metrics) {
    return <DashboardSkeleton />;
  }

  if (error && !metrics) {
    return (
      <div className="dashboard-fade-up flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/15">
          <AlertCircle className="h-7 w-7 text-destructive" />
        </div>
        <p className="text-lg font-semibold text-destructive">{error}</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Sign in as an admin and ensure the Spring Boot API is running at{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            {import.meta.env.VITE_API_BASE_URL}
          </code>
          . The dashboard requires{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">GET /api/admin/dashboard</code>.
        </p>
        <Button onClick={handleRefresh}>Retry</Button>
      </div>
    );
  }

  const m = metrics;

  return (
    <MotionStagger className="dashboard-page space-y-6 lg:space-y-8">
      <DashboardPageHeader
        title="Operations dashboard"
        description="Live statistics from parking slots, bookings, and tickets — synced from your backend."
        onRefresh={handleRefresh}
        isRefreshing={isValidating}
      />

      {error && metrics && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              Retry sync
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Occupied slots"
          value={formatNumber(m.occupied)}
          sublabel={`${m.occupancyRate}% of ${m.totalSlots} registered bays`}
          icon={Car}
          variant="occupied"
        />
        <StatCard
          label="Free slots"
          value={formatNumber(m.free)}
          sublabel="Available for new bookings"
          icon={CircleParking}
          variant="free"
        />
        <StatCard
          label="Total bookings"
          value={formatNumber(m.totalBookings)}
          sublabel={`${formatNumber(m.todayBookings)} today · ${formatNumber(m.activeBookings)} active`}
          icon={Ticket}
          variant="bookings"
          trend={m.bookingTrend}
          trendLabel="vs yesterday"
        />
        <StatCard
          label="Revenue"
          value={formatINR(m.revenue)}
          sublabel={`${formatINR(m.todayRevenue)} collected today`}
          icon={IndianRupee}
          variant="revenue"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <OccupancyChart
          data={m.occupancyChart}
          occupancyRate={m.occupancyRate}
          delay={250}
        />
        <WeeklyTrafficChart data={m.weeklyTraffic} delay={300} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart data={m.revenueByDay} delay={350} />
        </div>
        <QuickActions />
      </div>

      <div className="grid gap-4">
        <RecentActivityTable activities={m.recentActivity} delay={450} />

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border/60 bg-muted/10 px-4 py-3 text-xs text-muted-foreground">
          <LayoutGrid className="h-4 w-4 text-primary" />
          <span>
            Data source: <strong className="text-foreground">GET /api/admin/dashboard</strong> ·
            Auto-refresh every 60s · {formatNumber(m.totalSlots)} slots in database
          </span>
        </div>
      </div>
    </MotionStagger>
  );
}
