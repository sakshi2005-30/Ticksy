import { useEffect, useState } from "react";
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
import api, { getApiErrorMessage } from "../api/client";
import MetricCard from "../components/ui/MetricCard";
import PageHeader from "../components/ui/PageHeader";
import { useTimer } from "../context/TimerContext";
import { formatDuration } from "../utils/time";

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
      <p className="font-medium text-ink">{item.tooltipLabel || item.fullDate}</p>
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

function WeeklyActivityTooltip({ active, payload }) {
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

export default function AnalyticsPage() {
  const { sessions } = useTimer();
  const [range, setRange] = useState("weekly");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const tzOffset = new Date().getTimezoneOffset();

    api
      .get("/analytics", { params: { range, tzOffset } })
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Could not load analytics."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [range, sessions.length]);

  const totalSec = data?.totalSec ?? 0;
  const sessionCount = data?.sessionCount ?? 0;
  const avgSec = data?.avgSec ?? 0;
  const bestDay = data?.bestDay ?? null;
  const topDays = data?.topDays ?? [];
  const chartData = data?.chartData ?? [];
  const weeklyActivity = data?.weeklyActivity ?? [];
  const unit = data?.unit ?? (range === "daily" ? "minutes" : "hours");

  const maxDaySec = bestDay ? bestDay.seconds : 1;

  const totalHoursLabel =
    totalSec >= 3600
      ? `${(totalSec / 3600).toFixed(1)}h`
      : totalSec > 0
      ? formatDuration(totalSec)
      : "0h";

  const yMax = Math.max(
    unit === "minutes" ? 30 : 1,
    Math.ceil(Math.max(...chartData.map((d) => d.value), 0))
  );

  const weeklyMax = Math.max(
    1,
    Math.ceil(Math.max(...weeklyActivity.map((d) => d.hours), 0))
  );

  const chartTitle =
    range === "daily"
      ? "Today by hour"
      : range === "weekly"
      ? "Daily breakdown — last 7 days"
      : "Daily breakdown — last 30 days";

  const chartSubtitle =
    range === "daily"
      ? "Minutes tracked across today"
      : range === "weekly"
      ? "Hours tracked per day"
      : "Hours tracked each day over the past month";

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

      {error && (
        <div className="rounded-lg border border-clay/30 bg-clay-soft px-4 py-2.5 text-xs text-clay">
          {error}
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total tracked"
          value={loading && !data ? "—" : totalHoursLabel}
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
          value={loading && !data ? "—" : String(sessionCount)}
          detail={
            sessionCount === 1
              ? "1 session logged"
              : `${sessionCount} sessions logged`
          }
          accent="teal"
        />
        <MetricCard
          label="Most productive day"
          value={bestDay ? bestDay.monthDay : "—"}
          detail={
            bestDay
              ? `${bestDay.weekday} · ${formatDuration(bestDay.seconds)}`
              : "No data yet"
          }
          accent="olive"
        />
        <MetricCard
          label="Average session"
          value={avgSec > 0 ? formatDuration(avgSec) : "—"}
          detail={
            sessionCount > 0 ? "Mean block length" : "Log a session to see"
          }
          accent="sage"
        />
      </div>

      {/* Primary time breakdown chart */}
      <section className="rounded-xl border border-line bg-surface p-6 shadow-card">
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15px] font-medium text-ink">{chartTitle}</h2>
            <p className="mt-0.5 text-xs text-muted">{chartSubtitle}</p>
          </div>
          {totalSec > 0 && (
            <span className="text-xs font-medium tabular-nums text-sage">
              {formatDuration(totalSec)} total
            </span>
          )}
        </div>

        {loading && !data ? (
          <div className="flex h-60 items-center justify-center rounded-lg bg-canvas/50 text-xs text-muted">
            Loading analytics...
          </div>
        ) : sessionCount === 0 ? (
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
                data={chartData}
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
                    unit === "minutes" ? `${v}m` : `${v}h`
                  }
                  allowDecimals={false}
                />
                <Tooltip
                  content={<BreakdownTooltip unit={unit} />}
                  cursor={{ fill: "rgba(95, 122, 97, 0.06)" }}
                />
                <Bar
                  dataKey="value"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={range === "monthly" ? 16 : 36}
                >
                  {chartData.map((entry, index) => (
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

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyActivity}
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
                  domain={[0, weeklyMax]}
                  tickFormatter={(v) => `${v}h`}
                  allowDecimals={false}
                />
                <Tooltip
                  content={<WeeklyActivityTooltip />}
                  cursor={{ fill: "rgba(95, 122, 97, 0.06)" }}
                />
                <Bar dataKey="hours" radius={[5, 5, 0, 0]} maxBarSize={36}>
                  {weeklyActivity.map((entry) => (
                    <Cell
                      key={entry.dateKey}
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

          {topDays.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted">
              No active days to rank yet.
            </p>
          ) : (
            <ul className="space-y-4">
              {topDays.map((day, idx) => {
                const pct = Math.max(
                  6,
                  Math.round((day.seconds / maxDaySec) * 100)
                );
                return (
                  <li key={day.dateKey}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-ink">
                        {day.weekday}, {day.monthDay}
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
