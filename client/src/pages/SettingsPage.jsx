import { useState } from "react";
import { Check, RotateCcw, Trash2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { useTimer } from "../context/TimerContext";

const GOAL_OPTIONS = [2, 3, 4, 5, 6, 8];

export default function SettingsPage() {
  const { prefs, updatePrefs, sessions, clearSessions, restoreSampleSessions } =
    useTimer();

  const [nameInput, setNameInput] = useState(prefs.displayName || "");
  const [notice, setNotice] = useState("");

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || "Sakshi";
    setNameInput(cleaned);
    updatePrefs({ displayName: cleaned });
    showNotice("Profile preferences saved.");
  };

  const handleGoalChange = (hours) => {
    updatePrefs({ dailyGoalHours: hours });
    showNotice(`Daily goal set to ${hours}h.`);
  };

  const handleClear = () => {
    clearSessions();
    showNotice("All local sessions cleared.");
  };

  const handleRestore = () => {
    restoreSampleSessions();
    showNotice("Sample sessions restored.");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Workspace preferences and local preview controls."
        action={
          notice && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-sage-soft px-3 py-1.5 text-xs font-medium text-sage">
              <Check className="h-3.5 w-3.5" />
              {notice}
            </span>
          )
        }
      />

      {/* Profile section */}
      <section className="rounded-xl border border-line bg-surface p-6 shadow-card">
        <h2 className="text-[15px] font-medium text-ink">Profile</h2>
        <p className="mt-1 text-xs text-muted">
          Display name used across your workspace (syncs with your account once authentication is connected).
        </p>

        <form onSubmit={handleSaveProfile} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="display-name"
              className="mb-1.5 block text-xs font-medium text-ink-secondary"
            >
              Display name
            </label>
            <input
              id="display-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={60}
              className="w-full rounded-lg border border-line bg-canvas/70 px-3.5 py-2 text-sm text-ink transition-colors focus:border-sage focus:bg-surface focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-sage px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sage-hover"
          >
            Save
          </button>
        </form>
      </section>

      {/* Daily goal section */}
      <section className="rounded-xl border border-line bg-surface p-6 shadow-card">
        <h2 className="text-[15px] font-medium text-ink">Daily focus goal</h2>
        <p className="mt-1 text-xs text-muted">
          Updates the progress bar in the sidebar and your daily overview.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {GOAL_OPTIONS.map((hours) => {
            const active = prefs.dailyGoalHours === hours;
            return (
              <button
                key={hours}
                type="button"
                onClick={() => handleGoalChange(hours)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium tabular-nums transition-colors ${
                  active
                    ? "border-sage bg-sage-soft text-sage"
                    : "border-line bg-canvas/60 text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {hours}h
              </button>
            );
          })}
        </div>
      </section>

      {/* Data preview controls */}
      <section className="rounded-xl border border-line bg-surface p-6 shadow-card">
        <h2 className="text-[15px] font-medium text-ink">Preview data</h2>
        <p className="mt-1 text-xs text-muted">
          Currently showing{" "}
          <span className="font-medium tabular-nums text-ink">
            {sessions.length}
          </span>{" "}
          local {sessions.length === 1 ? "session" : "sessions"} stored in your browser. Use these controls to inspect empty states or reload sample data.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleRestore}
            className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-subtle"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore sample sessions
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={sessions.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-clay/30 bg-clay-soft/60 px-4 py-2 text-xs font-medium text-clay transition-colors hover:bg-clay-soft disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear all sessions
          </button>
        </div>
      </section>

      {/* Subtle status note */}
      <p className="px-1 text-xs text-muted">
        Frontend preview mode: backend authentication, MongoDB persistence, and live analytics endpoints will be connected next.
      </p>
    </div>
  );
}
