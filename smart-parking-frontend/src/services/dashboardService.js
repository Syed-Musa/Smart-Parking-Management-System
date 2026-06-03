import axiosInstance from "@/api/axiosInstance";

const DASHBOARD_ENDPOINT = "/api/admin/dashboard";

/**
 * Maps backend DashboardStatsDTO to the shape expected by dashboard UI components.
 */
export function mapDashboardResponse(data) {
  const occupied = data.occupiedSlots ?? 0;
  const free = data.freeSlots ?? 0;

  return {
    totalSlots: data.totalSlots ?? 0,
    occupied,
    free,
    occupancyRate: data.occupancyRate ?? 0,
    totalBookings: data.totalBookings ?? 0,
    activeBookings: data.activeBookings ?? 0,
    todayBookings: data.todayBookings ?? 0,
    bookingTrend: data.bookingTrend ?? 0,
    revenue: Math.round(data.totalRevenue ?? 0),
    todayRevenue: Math.round(data.todayRevenue ?? 0),
    weeklyTraffic: (data.weeklyTraffic ?? []).map((item) => ({
      day: item.day,
      entries: item.entries ?? 0,
      exits: item.exits ?? 0,
    })),
    revenueByDay: (data.revenueByDay ?? []).map((item) => ({
      day: item.day,
      revenue: Math.round(item.revenue ?? 0),
    })),
    occupancyChart: [
      { name: "Occupied", value: occupied, fill: "var(--chart-occupied)" },
      { name: "Free", value: free, fill: "var(--chart-free)" },
    ],
    recentActivity: (data.recentActivity ?? []).map((item) => ({
      id: `${item.activityType}-${item.id}`,
      activityType: item.activityType,
      vehicleNumber: item.vehicleNumber,
      slotNumber: item.slotNumber,
      entryTime: item.entryTime,
      exitTime: item.exitTime,
      status: item.status,
      amount: item.amount,
    })),
    activeSessions: data.activeBookings ?? occupied,
  };
}

/**
 * Fetches admin dashboard statistics from the backend.
 * @returns {Promise<import('./dashboardService').DashboardMetrics>}
 */
export async function fetchDashboardStats() {
  const { data } = await axiosInstance.get(DASHBOARD_ENDPOINT);
  return mapDashboardResponse(data);
}
