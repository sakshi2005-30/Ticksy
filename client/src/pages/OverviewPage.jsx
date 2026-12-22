import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import WeeklyChart from "../components/charts/WeeklyChart";
import RecentSessions from "../components/sessions/RecentSessions";
import StopwatchPanel from "../components/stopwatch/StopwatchPanel";
import MetricCard from "../components/ui/MetricCard";
import PageHeader from "../components/ui/PageHeader";
import { useTimer } from "../context/TimerContext";
import { formatDuration } from "../utils/time";

export default function OverviewPage() {
  const { sessions, stats, prefs } = useTimer();

  const todayDate = new Date().toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const goalSec = Math.max(1, prefs.dailyGoalHours) * 3600;
  const remainingSec = Math.max(0, goalSec - stats.todaySec);

  return (
    <div className="space-y-6">
      <PageHeader title="Make your time count." subtitle={todayDate} />

      {/* Summary metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          label="Today"
          value={stats.todaySec > 0 ? formatDuration(stats.todaySec) : "0m"}
          detail={
            remainingSec > 0
              ? `${formatDuration(remainingSec)} left of ${prefs.dailyGoalHours}h goal`
              : `Daily goal of ${prefs.dailyGoalHours}h reached`
          }
          accent="sage"
        />
        <MetricCard
          label="This week"
          value={stats.weekSec > 0 ? formatDuration(stats.weekSec) : "0m"}
          detail={`${stats.weekCount} ${stats.weekCount === 1 ? "session" : "sessions"} in the last 7 days`}
          accent="teal"
        />
        <MetricCard
          label="Completed sessions"
          value={String(stats.totalCount)}
          detail={`${stats.todayCount} completed today`}
          accent="olive"
        />
      </div>

      {/* Main row: Stopwatch + Weekly chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <StopwatchPanel variant="compact" />
        </div>

        <section className="flex flex-col justify-between rounded-xl border border-line bg-surface p-6 shadow-card lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-medium text-ink">
                Weekly activity
              </h2>
              <p className="mt-0.5 text-xs text-muted">Hours tracked per day</p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-sage transition-colors hover:text-sage-hover"
            >
              Analytics
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <WeeklyChart sessions={sessions} height={210} />
        </section>
      </div>

      {/* Recent sessions */}
      <RecentSessions sessions={sessions} limit={5} />
    </div>
  );
}
