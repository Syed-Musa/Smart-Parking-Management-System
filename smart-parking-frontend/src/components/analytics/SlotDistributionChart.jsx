import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { formatNumber } from "@/utils/format";

function DistributionTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
      <p className="font-medium">{item.name}</p>
      <p className="text-muted-foreground">{formatNumber(item.value)} bays</p>
    </div>
  );
}

export function SlotDistributionChart({
  data,
  ticketCount = 0,
  activeTicketSessions = 0,
  delay = 0,
}) {
  const hasData = data?.some((d) => d.value > 0);

  return (
    <ChartCard
      title="Slot distribution"
      description="Bay status breakdown from live slot registry"
      delay={delay}
      action={
        ticketCount > 0 ? (
          <span className="text-xs text-muted-foreground">
            {formatNumber(activeTicketSessions)} active ticket
            {activeTicketSessions !== 1 ? "s" : ""} · {formatNumber(ticketCount)} total
          </span>
        ) : null
      }
    >
      <div className="chart-theme-vars flex flex-col items-center gap-4 sm:flex-row">
        <div className="h-[240px] w-full sm:w-[55%]">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="transparent"
                  animationDuration={800}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<DistributionTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Register parking slots to see distribution
            </div>
          )}
        </div>
        <ul className="flex w-full flex-col gap-2.5 sm:w-[45%]">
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
