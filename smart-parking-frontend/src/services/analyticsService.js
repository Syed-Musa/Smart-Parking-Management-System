import { fetchDashboardStats } from "@/services/dashboardService";
import { fetchAllTickets } from "@/services/ticketService";

function normalizeDateTime(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.length >= 3) {
    const [y, m, d, h = 0, min = 0, s = 0] = value;
    const date = new Date(y, m - 1, d, h, min, s);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

/**
 * Occupancy % trend from weekly booking entries vs total slot capacity.
 */
export function buildOccupancyAreaData(metrics) {
  const totalSlots = metrics.totalSlots ?? 0;
  return (metrics.weeklyTraffic ?? []).map((item) => ({
    day: item.day,
    occupancy:
      totalSlots > 0
        ? Math.min(100, Math.round((item.entries / totalSlots) * 100))
        : 0,
    entries: item.entries ?? 0,
    exits: item.exits ?? 0,
  }));
}

/**
 * Slot distribution from dashboard counts; tickets add active-session context.
 */
export function buildSlotDistribution(metrics, tickets = []) {
  const occupied = metrics.occupiedSlots ?? 0;
  const free = metrics.freeSlots ?? 0;
  const total = metrics.totalSlots ?? 0;
  const other = Math.max(0, total - occupied - free);

  const segments = [
    {
      name: "Occupied",
      value: occupied,
      fill: "var(--chart-occupied)",
    },
    {
      name: "Available",
      value: free,
      fill: "var(--chart-free)",
    },
  ];

  if (other > 0) {
    segments.push({
      name: "Reserved / Other",
      value: other,
      fill: "var(--chart-reserved)",
    });
  }

  const activeTickets = tickets.filter(
    (t) => t.rawStatus === "ACTIVE" || t.status === "ACTIVE"
  ).length;
  if (activeTickets > 0 && segments.length) {
    return { segments, activeTickets };
  }

  return { segments, activeTickets };
}

export async function fetchAnalyticsData() {
  const [dashboard, tickets] = await Promise.all([
    fetchDashboardStats(),
    fetchAllTickets(),
  ]);

  const recentActivity = (dashboard.recentActivity ?? []).map((item) => ({
    ...item,
    entryTime: normalizeDateTime(item.entryTime),
    exitTime: normalizeDateTime(item.exitTime),
  }));

  const occupancyAreaData = buildOccupancyAreaData(dashboard);
  const slotDistribution = buildSlotDistribution(dashboard, tickets);

  return {
    totalSlots: dashboard.totalSlots,
    occupiedSlots: dashboard.occupied,
    freeSlots: dashboard.free,
    occupancyRate: dashboard.occupancyRate,
    totalBookings: dashboard.totalBookings,
    activeBookings: dashboard.activeBookings,
    todayRevenue: dashboard.todayRevenue,
    totalRevenue: dashboard.revenue,
    todayBookings: dashboard.todayBookings,
    bookingTrend: dashboard.bookingTrend,
    weeklyTraffic: dashboard.weeklyTraffic,
    revenueByDay: dashboard.revenueByDay,
    recentActivity,
    occupancyAreaData,
    slotDistribution: slotDistribution.segments,
    activeTicketSessions: slotDistribution.activeTickets,
    ticketCount: tickets.length,
  };
}
