import { useMemo, useState } from "react";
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
import { BarChart3 } from "lucide-react";
import WeeklyChart from "../components/charts/WeeklyChart";
import MetricCard from "../components/ui/MetricCard";
import PageHeader from "../components/ui/PageHeader";
import { useTimer } from "../context/TimerContext";
import {
  formatDuration,
  formatMonthDay,
  formatWeekdayShort,
  getLastNDays,
  isSameDay,
  startOfDay,
} from "../utils/time";

const RANGES = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

function BreakdownTooltip({ active, payload, unit }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-popover">
      <p className="font-medium text-ink">{item.tooltipLabel}</p>
      <p className="mt-0.5 tabular-nums text-muted">
        {item.seconds > 0 ? formatDuration(item.seconds) : `No time (${unit})`}
      </p>
      {item.count > 0 && (
        <p className="mt-0.5 tabular-nums text-muted">
          {item.count} {item.count === 1 ? "session" : "sessions"}
        </p>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  const { sessions } = useTimer();
  const [range, setRange] = useState("weekly");

  const analytics = useMemo(() => {
    const now = new Date();
    const todayStart = startOfDay(now);

    let filtered = [];
    let chartData = [];
    let unit = "hours";
    let chartTitle = "Time breakdown";
    let chartSubtitle = "";

    if (range === "daily") {
      unit = "minutes";
      chartTitle = "Today by hour";
      chartSubtitle = "Minutes tracked across today";
      filtered = sessions.filter((s) => isSameDay(new Date(s.startedAt), now));

      const buckets = Array.from({ length: 24 }, (_, hour) => ({
        hour,
        label:
          hour % 3 === 0 ? `${String(hour).padStart(2, "0")}:00` : "",
        tooltipLabel: `${String(hour).padStart(2, "0")}:00 – ${String(
          (hour + 1) % 24
        ).padStart(2, "0")}:00`,
        seconds: 0,
        count: 0,
      }));

      for (const s of filtered) {
        const hour = new Date(s.startedAt).getHours();
        buckets[hour].seconds += s.durationSec;
        buckets[hour].count += 1;
      }

      chartData = buckets.map((b) => ({
        ...b,
        value: Math.round(b.seconds / 60),
        isHighlight: b.hour === now.getHours(),
      }));
    } else if (range === "weekly") {
      chartTitle = "Daily breakdown — last 7 days";
      chartSubtitle = "Hours tracked per day";
      const days = getLastNDays(7);
      const start = days[0];
      filtered = sessions.filter((s) => new Date(s.startedAt) >= start);

      chartData = days.map((day) => {
        const daySessions = filtered.filter((s) =>
          isSameDay(new Date(s.startedAt), day)
        );
        const seconds = daySessions.reduce((sum, s) => sum + s.durationSec, 0);
        return {
          label: formatWeekdayShort(day),
          tooltipLabel: `${formatWeekdayShort(day)}, ${formatMonthDay(day)}`,
          seconds,
          count: daySessions.length,
          value: Number((seconds / 3600).toFixed(2)),
          isHighlight: isSameDay(day, now),
        };
      });
    } else {
      chartTitle = "Daily breakdown — last 30 days";
      chartSubtitle = "Hours tracked each day over the past month";
      const days = getLastNDays(30);
      const start = days[0];
      filtered = sessions.filter((s) => new Date(s.startedAt) >= start);

      chartData = days.map((day, idx) => {
        const daySessions = filtered.filter((s) =>
          isSameDay(new Date(s.startedAt), day)
        );
        const seconds = daySessions.reduce((sum, s) => sum + s.durationSec, 0);
        return {
          label: idx % 5 === 0 || idx === 29 ? formatMonthDay(day) : "",
          tooltipLabel: `${formatWeekdayShort(day)}, ${formatMonthDay(day)}`,
          seconds,
          count: daySessions.length,
          value: Number((seconds / 3600).toFixed(2)),
          isHighlight: isSameDay(day, now),
        };
      });
    }

    const totalSec = filtered.reduce((sum, s) => sum + s.durationSec, 0);
    const sessionCount = filtered.length;
    const avgSec = sessionCount > 0 ? Math.round(totalSec / sessionCount) : 0;

    // Most productive day across the selected range (or overall last 30d for daily)
    const dayTotalsMap = new Map();
    const sourceForBestDay =
      range === "daily"
        ? sessions.filter((s) => {
            const limit = new Date(todayStart);
            limit.setDate(todayStart.getDate() - 29);
            return new Date(s.startedAt) >= limit;
          })
        : filtered;

    for (const s of sourceForBestDay) {
      const d = startOfDay(new Date(s.startedAt));
      const key = d.toISOString();
      const prev = dayTotalsMap.get(key) || { date: d, seconds: 0, count: 0 };
      prev.seconds += s.durationSec;
      prev.count += 1;
      dayTotalsMap.set(key, prev);
    }

    const dayTotals = Array.from(dayTotalsMap.values()).sort(
      (a, b) => b.seconds - a.seconds
    );
    const bestDay = dayTotals[0] || null;
    const maxDaySec = bestDay ? bestDay.seconds : 1;

    return {
      chartData,
      unit,
      chartTitle,
      chartSubtitle,
      totalSec,
      sessionCount,
      avgSec,
      bestDay,
      dayTotals: dayTotals.slice(0, 6),
      maxDaySec,
    };
  }, [sessions, range]);

  const totalHoursLabel =
    analytics.totalSec >= 3600
      ? `${(analytics.totalSec / 3600).toFixed(1)}h`
      : analytics.totalSec > 0
      ? formatDuration(analytics.totalSec)
      : "0h";

  const yMax = Math.max(
    analytics.unit === "minutes" ? 30 : 1,
    Math.ceil(Math.max(...analytics.chartData.map((d) => d.value), 0))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="See how your focused time adds up across days, weeks, and months."
        action={
          <div
            className="inline-flex rounded-lg border border-line bg-surface p-0.5 shadow-card"
            role="tablist"
            aria-label="Analytics time range"
          >
            {RANGES.map((item) => {
              const active = range === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRange(item.id)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-sage-soft text-sage"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total tracked"
          value={totalHoursLabel}
          detail={
            range === "daily"
              ? "Tracked today"
              : range === "weekly"
              ? "Last 7 days"
              : "Last 30 days"
          }
          accent="sage"
        />
        <MetricCard
          label="Completed sessions"
          value={String(analytics.sessionCount)}
          detail={
            analytics.sessionCount === 1
              ? "1 session logged"
              : `${analytics.sessionCount} sessions logged`
          }
          accent="teal"
        />
        <MetricCard
          label="Most productive day"
          value={
            analytics.bestDay ? formatMonthDay(analytics.bestDay.date) : "—"
          }
          detail={
            analytics.bestDay
              ? `${formatWeekdayShort(analytics.bestDay.date)} · ${formatDuration(
                  analytics.bestDay.seconds
                )}`
              : "No data yet"
          }
          accent="olive"
        />
        <MetricCard
          label="Average session"
          value={analytics.avgSec > 0 ? formatDuration(analytics.avgSec) : "—"}
          detail={
            analytics.sessionCount > 0
              ? "Mean block length"
              : "Log a session to see"
          }
          accent="sage"
        />
      </div>

      {/* Primary time breakdown chart */}
      <section className="rounded-xl border border-line bg-surface p-6 shadow-card">
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15px] font-medium text-ink">
              {analytics.chartTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {analytics.chartSubtitle}
            </p>
          </div>
          {analytics.totalSec > 0 && (
            <span className="text-xs font-medium tabular-nums text-sage">
              {formatDuration(analytics.totalSec)} total
            </span>
          )}
        </div>

        {analytics.sessionCount === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center rounded-lg bg-canvas/60 px-6 text-center">
            <BarChart3 className="mb-2.5 h-5 w-5 text-muted" strokeWidth={1.6} />
            <p className="text-sm font-medium text-ink">No tracked time yet</p>
            <p className="mt-1 max-w-xs text-xs text-muted">
              There are no sessions in this time window. Track time with the stopwatch to populate this chart.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.chartData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                barCategoryGap={range === "monthly" ? "20%" : "26%"}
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
                  tick={{ fill: "#70736d", fontSize: 11 }}
                  interval={0}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#70736d", fontSize: 11 }}
                  domain={[0, yMax]}
                  tickFormatter={(v) =>
                    analytics.unit === "minutes" ? `${v}m` : `${v}h`
                  }
                  allowDecimals={false}
                />
                <Tooltip
                  content={<BreakdownTooltip unit={analytics.unit} />}
                  cursor={{ fill: "rgba(95, 122, 97, 0.06)" }}
                />
                <Bar
                  dataKey="value"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={range === "monthly" ? 16 : 36}
                >
                  {analytics.chartData.map((entry, index) => (
                    <Cell
                      key={`${entry.tooltipLabel}-${index}`}
                      fill={
                        entry.seconds === 0
                          ? "#eceae4"
                          : entry.isHighlight
                          ? "#5f7a61"
                          : "#a9bca9"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Secondary row: weekly rhythm + daily breakdown list */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-line bg-surface p-6 shadow-card lg:col-span-7">
          <div className="mb-4">
            <h2 className="text-[15px] font-medium text-ink">
              Weekly activity
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Consistent 7-day overview for quick comparison
            </p>
          </div>
          <WeeklyChart sessions={sessions} height={220} />
        </section>

        <section className="rounded-xl border border-line bg-surface p-6 shadow-card lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-[15px] font-medium text-ink">
              Top active days
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {range === "daily"
                ? "Highest days from the last 30 days"
                : `Ranked within this ${
                    range === "weekly" ? "week" : "month"
                  }`}
            </p>
          </div>

          {analytics.dayTotals.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted">
              No active days to rank yet.
            </p>
          ) : (
            <ul className="space-y-4">
              {analytics.dayTotals.map((day, idx) => {
                const pct = Math.max(
                  6,
                  Math.round((day.seconds / analytics.maxDaySec) * 100)
                );
                return (
                  <li key={day.date.toISOString()}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-ink">
                        {formatWeekdayShort(day.date)},{" "}
                        {formatMonthDay(day.date)}
                      </span>
                      <span className="tabular-nums text-muted">
                        {formatDuration(day.seconds)} &middot; {day.count}{" "}
                        {day.count === 1 ? "session" : "sessions"}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor:
                            idx === 0
                              ? "#5f7a61"
                              : idx === 1
                              ? "#5d7c80"
                              : "#9bb09c",
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
