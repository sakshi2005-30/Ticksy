import { ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatClockTime,
  formatDateLabel,
  formatDuration,
} from "../../utils/time";

export default function RecentSessions({ sessions, limit = 5 }) {
  const items = sessions.slice(0, limit);

  return (
    <section className="rounded-xl border border-line bg-surface shadow-card">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 className="text-[15px] font-medium text-ink">Recent sessions</h2>
        {sessions.length > 0 && (
          <Link
            to="/sessions"
            className="inline-flex items-center gap-1 text-xs font-medium text-sage transition-colors hover:text-sage-hover"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-subtle text-muted">
            <Clock className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <p className="text-sm font-medium text-ink">No sessions logged yet</p>
          <p className="mt-1 max-w-xs text-xs text-muted">
            Start the stopwatch above to record your first focused block.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-canvas/60"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {session.label}
                </p>
                <p className="mt-0.5 text-xs text-muted tabular-nums">
                  {formatDateLabel(session.startedAt)} &middot;{" "}
                  {formatClockTime(session.startedAt)} –{" "}
                  {formatClockTime(session.endedAt)}
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-sage-soft px-2.5 py-1 text-xs font-medium tabular-nums text-sage">
                {formatDuration(session.durationSec)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
