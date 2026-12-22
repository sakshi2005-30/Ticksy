import { useMemo } from "react";
import { Clock, Trash2 } from "lucide-react";
import StopwatchPanel from "../components/stopwatch/StopwatchPanel";
import PageHeader from "../components/ui/PageHeader";
import { useTimer } from "../context/TimerContext";
import {
  formatClockTime,
  formatDuration,
  isSameDay,
} from "../utils/time";

const QUICK_LABELS = [
  "Deep work",
  "DSA practice",
  "Reading",
  "Project build",
];

export default function StopwatchPage() {
  const {
    sessions,
    stats,
    prefs,
    description,
    setDescription,
    status,
    deleteSession,
  } = useTimer();

  const todaySessions = useMemo(() => {
    const today = new Date();
    return sessions.filter((s) => isSameDay(new Date(s.startedAt), today));
  }, [sessions]);

  const goalSec = Math.max(1, prefs.dailyGoalHours) * 3600;
  const progressPct = Math.min(100, Math.round((stats.todaySec / goalSec) * 100));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Stopwatch"
        subtitle="A quiet space to track one focused block at a time."
        action={
          <div className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs shadow-card">
            <span className="text-muted">Today</span>
            <span className="font-medium tabular-nums text-ink">
              {formatDuration(stats.todaySec)}
            </span>
            <span className="text-line-strong">|</span>
            <span className="tabular-nums text-muted">
              {progressPct}% of {prefs.dailyGoalHours}h
            </span>
          </div>
        }
      />

      <StopwatchPanel variant="focus" />

      {/* Quick suggestions when starting a session */}
      {status === "idle" && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 text-xs text-muted">Quick label:</span>
          {QUICK_LABELS.map((label) => {
            const active = description === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setDescription(active ? "" : label)}
                className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? "border-sage bg-sage-soft font-medium text-sage"
                    : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Today's log */}
      <section className="rounded-xl border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-[15px] font-medium text-ink">Today&apos;s log</h2>
          <span className="text-xs tabular-nums text-muted">
            {todaySessions.length}{" "}
            {todaySessions.length === 1 ? "session" : "sessions"}
          </span>
        </div>

        {todaySessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-subtle text-muted">
              <Clock className="h-4 w-4" strokeWidth={1.6} />
            </div>
            <p className="text-sm font-medium text-ink">Nothing tracked yet today</p>
            <p className="mt-1 text-xs text-muted">
              Your finished sessions from today will show up here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {todaySessions.map((session) => (
              <li
                key={session.id}
                className="group flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-canvas/60"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {session.label}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-muted">
                    {formatClockTime(session.startedAt)} –{" "}
                    {formatClockTime(session.endedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-sage-soft px-2.5 py-1 text-xs font-medium tabular-nums text-sage">
                    {formatDuration(session.durationSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteSession(session.id)}
                    className="rounded-md p-1.5 text-muted opacity-100 transition-colors hover:bg-clay-soft hover:text-clay sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label={`Delete ${session.label}`}
                    title="Delete session"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
