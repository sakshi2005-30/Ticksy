import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMemo } from "react";
import {
  formatDuration,
  formatMonthDay,
  formatWeekdayShort,
  getLastNDays,
  isSameDay,
} from "../../utils/time";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-popover">
      <p className="font-medium text-ink">{item.fullDate}</p>
      <p className="mt-0.5 tabular-nums text-muted">
        {item.seconds > 0 ? formatDuration(item.seconds) : "No time logged"}
      </p>
    </div>
  );
}

export default function WeeklyChart({ sessions, height = 220 }) {
  const data = useMemo(() => {
    const today = new Date();
    return getLastNDays(7).map((day) => {
      const seconds = sessions.reduce((acc, session) => {
        if (isSameDay(new Date(session.startedAt), day)) {
          return acc + session.durationSec;
        }
        return acc;
      }, 0);

      return {
        label: formatWeekdayShort(day),
        fullDate: formatMonthDay(day),
        seconds,
        hours: Number((seconds / 3600).toFixed(2)),
        isToday: isSameDay(day, today),
      };
    });
  }, [sessions]);

  const maxHours = Math.max(1, ...data.map((d) => d.hours));

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e7e5de"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#70736d", fontSize: 12 }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#70736d", fontSize: 11 }}
            domain={[0, Math.ceil(maxHours)]}
            tickFormatter={(v) => `${v}h`}
            allowDecimals={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(95, 122, 97, 0.06)" }}
          />
          <Bar dataKey="hours" radius={[5, 5, 0, 0]} maxBarSize={36}>
            {data.map((entry) => (
              <Cell
                key={entry.fullDate}
                fill={
                  entry.seconds === 0
                    ? "#eceae4"
                    : entry.isToday
                    ? "#5f7a61"
                    : "#b6c5b7"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
