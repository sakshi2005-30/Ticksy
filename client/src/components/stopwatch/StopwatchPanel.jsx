import { useState } from "react";
import { Check, Maximize2, Pause, Play, RotateCcw, Square } from "lucide-react";
import { Link } from "react-router-dom";
import { useTimer } from "../../context/TimerContext";
import { formatCentiseconds, formatDuration, formatHMS } from "../../utils/time";

export default function StopwatchPanel({ variant = "compact" }) {
  const {
    description,
    setDescription,
    status,
    saving,
    saveError,
    elapsedMs,
    elapsedSec,
    start,
    pause,
    resume,
    stop,
    save,
    reset,
  } = useTimer();

  const [lastSaved, setLastSaved] = useState(null);

  const isFocus = variant === "focus";
  const isRunning = status === "running";
  const isPaused = status === "paused";
  const isStopped = status === "stopped";

  const handleSave = async () => {
    const saved = await save();
    if (saved) {
      setLastSaved(saved);
    }
  };

  const handleStart = () => {
    setLastSaved(null);
    start();
  };

  const statusLabel = isRunning
    ? "Tracking"
    : isPaused
    ? "Paused"
    : isStopped
    ? "Stopped"
    : "Stopwatch";

  return (
    <section
      className={`rounded-xl border border-line bg-surface shadow-card transition-colors ${
        isRunning ? "border-sage-muted/70" : ""
      } ${isFocus ? "px-6 py-10 sm:px-10 sm:py-12" : "p-6 sm:p-7"}`}
      aria-label="Stopwatch"
    >
      {/* Top row: status label + optional focus link */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full transition-colors ${
              isRunning
                ? "bg-sage animate-pulse"
                : isPaused
                ? "bg-olive"
                : isStopped
                ? "bg-clay"
                : "bg-line-strong"
            }`}
          />
          <span className="text-xs font-medium tracking-[0.04em] text-muted uppercase">
            {statusLabel}
          </span>
        </div>

        {!isFocus && (
          <Link
            to="/stopwatch"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-subtle hover:text-ink"
            title="Open focus view"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Focus view</span>
          </Link>
        )}
      </div>

      {/* Timer display */}
      <div className={isFocus ? "my-10 text-center" : "my-7"}>
        <div
          className={`inline-flex items-baseline font-sans font-medium tracking-[-0.03em] tabular-nums transition-colors ${
            isFocus
              ? "text-[56px] leading-none sm:text-[84px]"
              : "text-[46px] leading-none sm:text-[58px]"
          } ${isRunning ? "text-ink" : isPaused || isStopped ? "text-ink-secondary" : "text-ink"}`}
        >
          <span>{formatHMS(elapsedSec)}</span>
          <span
            className={`ml-0.5 font-normal text-muted ${
              isFocus ? "text-[22px] sm:text-[32px]" : "text-[18px] sm:text-[22px]"
            }`}
          >
            .{formatCentiseconds(elapsedMs)}
          </span>
        </div>
        {isFocus && (
          <p className="mt-3 text-sm text-muted">
            {isRunning
              ? "Stay with one thing. Stop or save when you're done."
              : isPaused
              ? "Paused — resume to continue, stop to finish, or save this session."
              : isStopped
              ? "Stopped — save this session to your log, or reset to discard it."
              : "Describe your focus and start the clock."}
          </p>
        )}
      </div>

      {/* Session description input */}
      <div className={isFocus ? "mx-auto max-w-md" : ""}>
        <label htmlFor={`session-desc-${variant}`} className="sr-only">
          Session description
        </label>
        <input
          id={`session-desc-${variant}`}
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What are you working on?"
          maxLength={120}
          className={`w-full rounded-lg border border-line bg-canvas/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-sage focus:bg-surface focus:outline-none ${
            isFocus ? "text-center" : ""
          }`}
        />
      </div>

      {/* Controls */}
      <div
        className={`mt-5 flex flex-wrap items-center gap-2.5 ${
          isFocus ? "justify-center" : ""
        }`}
      >
        {status === "idle" && (
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center gap-2 rounded-lg bg-sage px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sage-hover focus:outline-none focus:ring-2 focus:ring-sage/30"
          >
            <Play className="h-4 w-4 fill-current" />
            Start session
          </button>
        )}

        {isRunning && (
          <>
            <button
              type="button"
              onClick={pause}
              className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-subtle focus:outline-none focus:ring-2 focus:ring-line-strong"
            >
              <Pause className="h-4 w-4" />
              Pause
            </button>
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ink/90 focus:outline-none focus:ring-2 focus:ring-ink/25"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={elapsedSec < 1 || saving}
              className="inline-flex items-center gap-2 rounded-lg bg-sage px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sage-hover focus:outline-none focus:ring-2 focus:ring-sage/30 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {saving ? "Saving..." : "Save"}
            </button>
          </>
        )}

        {isPaused && (
          <>
            <button
              type="button"
              onClick={resume}
              className="inline-flex items-center gap-2 rounded-lg bg-sage px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sage-hover focus:outline-none focus:ring-2 focus:ring-sage/30"
            >
              <Play className="h-4 w-4 fill-current" />
              Resume
            </button>
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ink/90 focus:outline-none focus:ring-2 focus:ring-ink/25"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={elapsedSec < 1 || saving}
              className="inline-flex items-center gap-2 rounded-lg border border-sage/40 bg-sage-soft px-4 py-2.5 text-sm font-medium text-sage transition-colors hover:bg-sage-soft/70 focus:outline-none focus:ring-2 focus:ring-sage/25 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </>
        )}

        {isStopped && (
          <>
            <button
              type="button"
              onClick={handleSave}
              disabled={elapsedSec < 1 || saving}
              className="inline-flex items-center gap-2 rounded-lg bg-sage px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sage-hover focus:outline-none focus:ring-2 focus:ring-sage/30 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </>
        )}
      </div>

      {/* Subtle saved confirmation or error */}
      {saveError && (
        <p className={`mt-4 text-xs text-clay ${isFocus ? "text-center" : ""}`}>
          {saveError}
        </p>
      )}
      {lastSaved && status === "idle" && !saveError && (
        <p
          className={`mt-4 text-xs text-sage ${isFocus ? "text-center" : ""}`}
        >
          Saved &ldquo;{lastSaved.label}&rdquo; &middot;{" "}
          <span className="tabular-nums">{formatDuration(lastSaved.durationSec)}</span>
        </p>
      )}
    </section>
  );
}
