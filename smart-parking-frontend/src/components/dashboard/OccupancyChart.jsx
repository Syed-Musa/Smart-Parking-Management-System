import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { formatNumber } from "@/utils/format";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
      <p className="font-medium">{payload[0].name}</p>
      <p className="text-muted-foreground">{formatNumber(payload[0].value)} slots</p>
    </div>
  );
}

export function OccupancyChart({ data, occupancyRate, delay = 0 }) {
  const hasData = data?.some((d) => d.value > 0);

  return (
    <ChartCard
      title="Slot occupancy"
      description="Live occupied vs available bays"
      delay={delay}
      action={
        <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">
          {occupancyRate}% full
        </span>
      }
    >
      <div className="chart-theme-vars flex flex-col items-center gap-4 sm:flex-row">
        <div className="h-[220px] w-full sm:w-[55%]">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="transparent"
                  animationBegin={0}
                  animationDuration={800}
                >
                  {data.map((entry, index) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No slot activity yet
            </div>
          )}
        </div>
        <ul className="flex w-full flex-col gap-3 sm:w-[45%]">
          {data.map((item) => (
            <li
              key={item.name}
              className="flex items-center justify-between rounded-lg border border-border/50 bg-muted/20 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: item.fill }}
                />
                <span className="text-sm font-medium">{item.name}</span>
              </div>
              <span className="text-sm font-bold tabular-nums">
                {formatNumber(item.value)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
