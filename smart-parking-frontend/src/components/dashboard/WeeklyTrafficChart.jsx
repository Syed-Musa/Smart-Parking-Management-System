import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { useChartTheme } from "@/hooks/useChartTheme";

function TrafficTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 font-medium">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} style={{ color: item.color }}>
          {item.name}: {item.value}
        </p>
      ))}
    </div>
  );
}

export function WeeklyTrafficChart({ data, delay = 0, className = "lg:col-span-2" }) {
  const theme = useChartTheme();

  return (
    <ChartCard
      title="Weekly traffic"
      description="Entries and exits — last 7 days"
      delay={delay}
      className={className}
    >
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: theme.axis, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: theme.axis, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<TrafficTooltip />} cursor={{ fill: theme.primary, opacity: 0.08 }} />
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
              formatter={(value) => (
                <span className="text-muted-foreground">{value}</span>
              )}
            />
            <Bar
              dataKey="entries"
              name="Entries"
              fill={theme.primary}
              radius={[6, 6, 0, 0]}
              animationDuration={900}
            />
            <Bar
              dataKey="exits"
              name="Exits"
              fill={theme.accent}
              radius={[6, 6, 0, 0]}
              animationDuration={900}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
