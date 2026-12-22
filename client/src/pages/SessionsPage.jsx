import { useMemo, useState } from "react";
import { Clock, Search, Timer, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../components/ui/PageHeader";
import { useTimer } from "../context/TimerContext";
import {
  formatClockTime,
  formatDateLabel,
  formatDuration,
  isSameDay,
  startOfDay,
} from "../utils/time";

const RANGE_OPTIONS = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
];

export default function SessionsPage() {
  const { sessions, deleteSession } = useTimer();
  const [query, setQuery] = useState("");
  const [range, setRange] = useState("all");

  const filteredSessions = useMemo(() => {
    const now = new Date();
    const todayStart = startOfDay(now);
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - 6);
    const monthStart = new Date(todayStart);
    monthStart.setDate(todayStart.getDate() - 29);

    const normalizedQuery = query.trim().toLowerCase();

    return sessions.filter((session) => {
      const date = new Date(session.startedAt);

      if (range === "today" && !isSameDay(date, now)) return false;
      if (range === "7d" && date < weekStart) return false;
      if (range === "30d" && date < monthStart) return false;

      if (
        normalizedQuery &&
        !session.label.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }

      return true;
    });
  }, [sessions, query, range]);

  const totalFilteredSec = useMemo(
    () => filteredSessions.reduce((sum, s) => sum + s.durationSec, 0),
    [filteredSessions]
  );

  const hasActiveFilters = query.trim().length > 0 || range !== "all";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sessions"
        subtitle="A complete history of your tracked focus blocks."
        action={
          <Link
            to="/stopwatch"
            className="inline-flex items-center gap-2 rounded-lg bg-sage px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sage-hover"
          >
            <Timer className="h-4 w-4" />
            Track session
          </Link>
        }
      />

      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sessions..."
            aria-label="Search sessions"
            className="w-full rounded-lg border border-line bg-surface py-2 pr-3 pl-9 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-sage focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div
            className="inline-flex rounded-lg border border-line bg-surface p-0.5"
            role="tablist"
            aria-label="Filter sessions by date range"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = range === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRange(opt.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-sage-soft text-sage"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Session list card */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between border-b border-line px-6 py-3.5 text-xs text-muted">
          <span className="tabular-nums">
            {filteredSessions.length}{" "}
            {filteredSessions.length === 1 ? "session" : "sessions"}
          </span>
          <span className="tabular-nums">
            Total:{" "}
            <strong className="font-medium text-ink">
              {totalFilteredSec > 0 ? formatDuration(totalFilteredSec) : "0m"}
            </strong>
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-subtle text-muted">
              <Clock className="h-5 w-5" strokeWidth={1.6} />
            </div>
            <p className="text-sm font-medium text-ink">No sessions yet</p>
            <p className="mt-1 max-w-xs text-xs text-muted">
              Once you track and save time with the stopwatch, your history will appear here.
            </p>
            <Link
              to="/stopwatch"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-subtle"
            >
              Open stopwatch
            </Link>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <p className="text-sm font-medium text-ink">No matching sessions</p>
            <p className="mt-1 text-xs text-muted">
              Try a different search term or date range.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setRange("all");
                }}
                className="mt-4 rounded-lg border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/50 text-[11px] font-medium tracking-[0.05em] text-muted uppercase">
                    <th className="px-6 py-3 font-medium">Session</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Time</th>
                    <th className="px-4 py-3 text-right font-medium">Duration</th>
                    <th className="w-12 px-4 py-3" aria-label="Actions" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredSessions.map((session) => (
                    <tr
                      key={session.id}
                      className="group transition-colors hover:bg-canvas/60"
                    >
                      <td className="max-w-xs truncate px-6 py-3.5 font-medium text-ink">
                        {session.label}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-secondary">
                        {formatDateLabel(session.startedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums text-muted">
                        {formatClockTime(session.startedAt)} –{" "}
                        {formatClockTime(session.endedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <span className="inline-block rounded-md bg-sage-soft px-2.5 py-1 text-xs font-medium tabular-nums text-sage">
                          {formatDuration(session.durationSec)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteSession(session.id)}
                          className="rounded-md p-1.5 text-muted opacity-0 transition-colors hover:bg-clay-soft hover:text-clay group-hover:opacity-100 focus:opacity-100"
                          aria-label={`Delete ${session.label}`}
                          title="Delete session"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked rows */}
            <ul className="divide-y divide-line md:hidden">
              {filteredSessions.map((session) => (
                <li
                  key={session.id}
                  className="flex items-start justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {session.label}
                    </p>
                    <p className="mt-1 text-xs tabular-nums text-muted">
                      {formatDateLabel(session.startedAt)} &middot;{" "}
                      {formatClockTime(session.startedAt)} –{" "}
                      {formatClockTime(session.endedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-md bg-sage-soft px-2.5 py-1 text-xs font-medium tabular-nums text-sage">
                      {formatDuration(session.durationSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteSession(session.id)}
                      className="rounded-md p-1.5 text-muted hover:bg-clay-soft hover:text-clay"
                      aria-label={`Delete ${session.label}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
