import { useState } from "react";
import { Menu } from "lucide-react";
import { Link } from "react-router-dom";
import Sidebar, { TicksyMark } from "./Sidebar";
import { useTimer } from "../../context/TimerContext";
import { formatHMS } from "../../utils/time";

export default function AppShell({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { status, elapsedSec } = useTimer();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 text-ink-secondary hover:bg-subtle hover:text-ink"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <TicksyMark className="h-6 w-6" />
            <span className="font-serif text-lg font-medium tracking-tight text-ink">
              Ticksy
            </span>
          </Link>
        </div>

        {status !== "idle" && (
          <Link
            to="/stopwatch"
            className="flex items-center gap-2 rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium tabular-nums text-ink"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                status === "running"
                  ? "bg-sage"
                  : status === "stopped"
                  ? "bg-clay"
                  : "bg-olive"
              }`}
            />
            {formatHMS(elapsedSec)}
          </Link>
        )}
      </header>

      {/* Main content area */}
      <main className="lg:pl-60">
        <div className="mx-auto w-full max-w-5xl px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
