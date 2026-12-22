import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../api/client";
import { TicksyMark } from "../components/layout/Sidebar";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { signin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signin({ email, password });
      navigate("/", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to sign in. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex items-center gap-2.5">
            <TicksyMark className="h-8 w-8" />
            <span className="font-serif text-2xl font-medium tracking-tight text-ink">
              Ticksy
            </span>
          </div>
          <h1 className="font-serif text-[26px] font-medium leading-tight text-ink">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Sign in to continue tracking your focused time.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-line bg-surface p-6 shadow-card sm:p-7"
        >
          {error && (
            <div className="mb-4 rounded-lg border border-clay/30 bg-clay-soft px-3.5 py-2.5 text-xs text-clay">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-ink-secondary"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-line bg-canvas/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-ink-secondary"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-line bg-canvas/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-lg bg-sage px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sage-hover focus:outline-none focus:ring-2 focus:ring-sage/30 disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          New to Ticksy?{" "}
          <Link
            to="/signup"
            className="font-medium text-sage transition-colors hover:text-sage-hover"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
