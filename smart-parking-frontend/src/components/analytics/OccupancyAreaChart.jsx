import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { useChartTheme } from "@/hooks/useChartTheme";
import { formatNumber } from "@/utils/format";

function OccupancyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
      <p className="font-medium">{label}</p>
      <p className="text-primary">{point?.occupancy ?? 0}% occupancy</p>
      <p className="text-xs text-muted-foreground">
        {formatNumber(point?.entries)} entries · {formatNumber(point?.exits)} exits
      </p>
    </div>
  );
}

export function OccupancyAreaChart({ data, occupancyRate, delay = 0 }) {
  const theme = useChartTheme();
  const hasData = data?.length > 0;

  return (
    <ChartCard
      title="Occupancy trend"
      description="Daily booking load vs total bay capacity (last 7 days)"
      delay={delay}
      action={
        <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">
          Now {occupancyRate}%
        </span>
      }
      className="lg:col-span-2"
    >
      <div className="h-[280px] w-full">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="occupancyAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.primary} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={theme.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: theme.axis, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: theme.axis, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={<OccupancyTooltip />} />
              <Area
                type="monotone"
                dataKey="occupancy"
                name="Occupancy"
                stroke={theme.primary}
                strokeWidth={2}
                fill="url(#occupancyAreaGradient)"
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No occupancy data yet
          </div>
        )}
      </div>
    </ChartCard>
  );
}
