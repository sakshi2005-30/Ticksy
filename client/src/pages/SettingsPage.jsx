import { useEffect, useState } from "react";
import { Check, RotateCcw, Trash2 } from "lucide-react";
import { getApiErrorMessage } from "../api/client";
import PageHeader from "../components/ui/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useTimer } from "../context/TimerContext";

const GOAL_OPTIONS = [2, 3, 4, 5, 6, 8];

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { prefs, updatePrefs, sessions, clearSessions, restoreSampleSessions } =
    useTimer();

  const [nameInput, setNameInput] = useState(user?.name || prefs.displayName || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.name) {
      setNameInput(user.name);
      updatePrefs({
        displayName: user.name,
        dailyGoalHours: user.dailyGoalHours ?? prefs.dailyGoalHours,
      });
    }
  }, [user?.name, user?.dailyGoalHours, updatePrefs, prefs.dailyGoalHours]);

  const showNotice = (message) => {
    setError("");
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setError("Display name cannot be empty.");
      return;
    }

    setSavingProfile(true);
    setError("");
    try {
      const updated = await updateProfile({ name: cleaned });
      updatePrefs({ displayName: updated.name });
      showNotice("Profile saved.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not update profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleGoalChange = async (hours) => {
    setError("");
    try {
      await updateProfile({ dailyGoalHours: hours });
      updatePrefs({ dailyGoalHours: hours });
      showNotice(`Daily goal set to ${hours}h.`);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not update daily goal."));
    }
  };

  const handleClear = () => {
    clearSessions();
    showNotice("All local sessions cleared.");
  };

  const handleRestore = () => {
    restoreSampleSessions();
    showNotice("Sample sessions restored.");
  };

  const activeGoal = user?.dailyGoalHours ?? prefs.dailyGoalHours;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Account preferences and workspace defaults."
        action={
          notice && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-sage-soft px-3 py-1.5 text-xs font-medium text-sage">
              <Check className="h-3.5 w-3.5" />
              {notice}
            </span>
          )
        }
      />

      {error && (
        <div className="rounded-lg border border-clay/30 bg-clay-soft px-4 py-2.5 text-xs text-clay">
          {error}
        </div>
      )}

      {/* Profile section */}
      <section className="rounded-xl border border-line bg-surface p-6 shadow-card">
        <h2 className="text-[15px] font-medium text-ink">Profile</h2>
        <p className="mt-1 text-xs text-muted">
          Signed in as <span className="font-medium text-ink">{user?.email}</span>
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
            disabled={savingProfile}
            className="rounded-lg bg-sage px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sage-hover disabled:opacity-60"
          >
            {savingProfile ? "Saving..." : "Save"}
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
            const active = activeGoal === hours;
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
          local {sessions.length === 1 ? "session" : "sessions"} stored in your browser. Sessions will move to MongoDB in the next step.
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
    </div>
  );
}
