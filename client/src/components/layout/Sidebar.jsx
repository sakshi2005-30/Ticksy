import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  History,
  LayoutDashboard,
  LogOut,
  Settings,
  Timer,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTimer } from "../../context/TimerContext";
import { formatDuration, formatHMS } from "../../utils/time";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/stopwatch", label: "Stopwatch", icon: Timer },
  { to: "/sessions", label: "Sessions", icon: History },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function TicksyMark({ className = "h-7 w-7" }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg bg-sage text-white ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-4 w-4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="7.5" />
        <path d="M12 8v4l2.7 1.8" />
      </svg>
    </div>
  );
}

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const { status, elapsedSec, stats, prefs } = useTimer();
  const navigate = useNavigate();
  const dailyGoalHours = user?.dailyGoalHours ?? prefs.dailyGoalHours;
  const goalSec = Math.max(1, dailyGoalHours) * 3600;
  const progressPct = Math.min(100, Math.round((stats.todaySec / goalSec) * 100));

  const handleLogout = async () => {
    try {
      await logout();
      onClose?.();
      navigate("/login", { replace: true });
    } catch {
      // Ignore logout network error and still redirect
      navigate("/login", { replace: true });
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface border-r border-line">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5">
        <NavLink to="/" onClick={onClose} className="flex items-center gap-2.5">
          <TicksyMark />
          <span className="font-serif text-[21px] font-medium tracking-tight text-ink">
            Ticksy
          </span>
        </NavLink>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1.5 text-muted hover:bg-subtle hover:text-ink lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3" aria-label="Primary navigation">
        <p className="mb-2 px-3 text-[11px] font-medium tracking-[0.06em] text-muted uppercase">
          Workspace
        </p>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${
                    isActive
                      ? "bg-sage-soft font-medium text-sage"
                      : "text-ink-secondary hover:bg-subtle hover:text-ink"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        isActive ? "text-sage" : "text-muted group-hover:text-ink-secondary"
                      }`}
                      strokeWidth={1.75}
                    />
                    <span className="flex-1">{label}</span>
                    {label === "Stopwatch" && status === "running" && (
                      <span
                        className="h-2 w-2 rounded-full bg-sage"
                        title="Stopwatch running"
                      />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom status / daily goal summary */}
      <div className="border-t border-line p-4">
        {status !== "idle" ? (
          <NavLink
            to="/stopwatch"
            onClick={onClose}
            className="mb-3 flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2.5 text-xs transition-colors hover:border-line-strong"
          >
            <span className="flex items-center gap-2 text-ink-secondary">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === "running"
                    ? "bg-sage"
                    : status === "stopped"
                    ? "bg-clay"
                    : "bg-olive"
                }`}
              />
              {status === "running"
                ? "Tracking"
                : status === "stopped"
                ? "Stopped"
                : "Paused"}
            </span>
            <span className="font-medium tabular-nums text-ink">
              {formatHMS(elapsedSec)}
            </span>
          </NavLink>
        ) : null}

        <div className="px-1">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-muted">Today</span>
            <span className="font-medium tabular-nums text-ink">
              {formatDuration(stats.todaySec)}{" "}
              <span className="font-normal text-muted">/ {dailyGoalHours}h</span>
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full rounded-full bg-sage transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {user && (
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3.5 px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-muted">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="shrink-0 rounded-md p-1.5 text-muted transition-colors hover:bg-subtle hover:text-ink"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-ink/25 transition-opacity"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 max-w-[82vw] shadow-popover">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
