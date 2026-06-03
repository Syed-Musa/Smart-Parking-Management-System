import { AlertCircle, BarChart3, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MotionStagger } from "@/components/motion/MotionStagger";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { WeeklyTrafficChart } from "@/components/dashboard/WeeklyTrafficChart";
import { RecentActivityTable } from "@/components/dashboard/RecentActivityTable";
import { AnalyticsStats } from "@/components/analytics/AnalyticsStats";
import { OccupancyAreaChart } from "@/components/analytics/OccupancyAreaChart";
import { SlotDistributionChart } from "@/components/analytics/SlotDistributionChart";
import { AnalyticsSkeleton } from "@/components/analytics/AnalyticsSkeleton";
import { useAnalyticsData } from "@/hooks/useAnalyticsData";

export function AnalyticsPage() {
  const { analytics, isLoading, isValidating, error, refresh } = useAnalyticsData();

  const handleRefresh = async () => {
    try {
      await refresh();
      toast.success("Analytics synced");
    } catch {
      toast.error("Could not refresh analytics");
    }
  };

  if (isLoading && !analytics) {
    return <AnalyticsSkeleton />;
  }

  if (error && !analytics) {
    return (
      <div
        className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center"
        role="alert"
      >
        <AlertCircle className="h-12 w-12 text-destructive" aria-hidden />
        <h2 className="text-lg font-semibold text-destructive">{error}</h2>
        <p className="max-w-lg text-sm text-muted-foreground">
          Sign in as admin and ensure the API is running. Analytics uses{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            GET /api/admin/dashboard
          </code>{" "}
          and{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            GET /api/tickets
          </code>
          .
        </p>
        <Button onClick={handleRefresh}>Retry</Button>
      </div>
    );
  }

  const a = analytics;

  return (
    <MotionStagger className="dashboard-page space-y-6 lg:space-y-8">
      <DashboardPageHeader
        title="Analytics"
        description="Operational insights from dashboard metrics, bookings, slots, and ticket sessions."
        onRefresh={handleRefresh}
        isRefreshing={isValidating}
      />

      {error && analytics && (
        <Card className="border-destructive/40 bg-destructive/5" role="alert">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <AnalyticsStats data={a} />

      <div className="grid gap-4 lg:grid-cols-3">
        <OccupancyAreaChart
          data={a.occupancyAreaData}
          occupancyRate={a.occupancyRate}
          delay={200}
        />
        <SlotDistributionChart
          data={a.slotDistribution}
          ticketCount={a.ticketCount}
          activeTicketSessions={a.activeTicketSessions}
          delay={250}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart data={a.revenueByDay} delay={300} />
        </div>
        <WeeklyTrafficChart data={a.weeklyTraffic} delay={350} className="lg:col-span-1" />
      </div>

      <RecentActivityTable activities={a.recentActivity} delay={400} />

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border/60 bg-muted/10 px-4 py-3 text-xs text-muted-foreground">
        <BarChart3 className="h-4 w-4 text-primary" aria-hidden />
        <span>
          Data sources:{" "}
          <strong className="text-foreground">GET /api/admin/dashboard</strong> ·{" "}
          <strong className="text-foreground">GET /api/tickets</strong> · Auto-refresh
          every 60s
        </span>
      </div>
    </MotionStagger>
  );
}
