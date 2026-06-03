import {
  Activity,
  Car,
  CircleParking,
  IndianRupee,
  LayoutGrid,
  Percent,
  Ticket,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { MotionStagger } from "@/components/motion/MotionStagger";
import { formatINR, formatNumber } from "@/utils/format";

export function AnalyticsStats({ data }) {
  return (
    <MotionStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
      <StatCard
        label="Total slots"
        value={formatNumber(data.totalSlots)}
        sublabel="Registered parking bays"
        icon={LayoutGrid}
        variant="default"
      />
      <StatCard
        label="Occupied slots"
        value={formatNumber(data.occupiedSlots)}
        sublabel={`${data.occupancyRate}% occupancy`}
        icon={Car}
        variant="occupied"
      />
      <StatCard
        label="Free slots"
        value={formatNumber(data.freeSlots)}
        sublabel="Available now"
        icon={CircleParking}
        variant="free"
      />
      <StatCard
        label="Occupancy rate"
        value={`${data.occupancyRate}%`}
        sublabel="Live facility utilization"
        icon={Percent}
        variant="occupied"
      />
      <StatCard
        label="Total bookings"
        value={formatNumber(data.totalBookings)}
        sublabel={`${formatNumber(data.todayBookings)} today`}
        icon={Ticket}
        variant="bookings"
        trend={data.bookingTrend}
        trendLabel="vs yesterday"
      />
      <StatCard
        label="Active bookings"
        value={formatNumber(data.activeBookings)}
        sublabel="Sessions in progress"
        icon={Activity}
        variant="bookings"
      />
      <StatCard
        label="Today revenue"
        value={formatINR(data.todayRevenue)}
        sublabel={`${formatINR(data.totalRevenue)} all-time`}
        icon={IndianRupee}
        variant="revenue"
        className="sm:col-span-2 lg:col-span-1"
      />
    </MotionStagger>
  );
}
