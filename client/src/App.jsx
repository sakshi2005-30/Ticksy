import { useEffect, useState } from "react";

function App() {
  const [health, setHealth] = useState({ status: "checking", database: "unknown" });

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth({ status: "offline", database: "disconnected" }));
  }, []);

  const isOnline = health.status === "ok";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight text-white">Ticksy</h1>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              isOnline
                ? "bg-emerald-500/15 text-emerald-400"
                : health.status === "checking"
                ? "bg-amber-500/15 text-amber-400"
                : "bg-rose-500/15 text-rose-400"
            }`}
          >
            {isOnline ? "API Online" : health.status === "checking" ? "Checking..." : "API Offline"}
          </span>
        </div>

        <p className="text-sm text-slate-400">
          Phase 0 setup is complete. Your React + Tailwind frontend and Express API are connected.
        </p>

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-slate-400">Server</span>
            <span className="font-mono text-slate-200">{health.status}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-400">Database</span>
            <span className="font-mono text-slate-200">{health.database}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
