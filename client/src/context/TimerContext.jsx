import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createSampleSessions } from "../data/sampleSessions";
import { isSameDay, startOfDay } from "../utils/time";

const SESSIONS_KEY = "ticksy_sessions_v1";
const PREFS_KEY = "ticksy_prefs_v1";

const TimerContext = createContext(null);

function loadInitialSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fall back to sample sessions when storage is unavailable
  }
  return createSampleSessions();
}

function loadInitialPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { displayName: "Sakshi", dailyGoalHours: 4, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore invalid stored preferences
  }
  return { displayName: "Sakshi", dailyGoalHours: 4 };
}

export function TimerProvider({ children }) {
  const [sessions, setSessions] = useState(loadInitialSessions);
  const [prefs, setPrefs] = useState(loadInitialPrefs);

  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("idle"); // idle | running | paused | stopped
  const [elapsedMs, setElapsedMs] = useState(0);
  const [startedAtIso, setStartedAtIso] = useState(null);

  const segmentStartRef = useRef(null);
  const accumulatedMsRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    if (status !== "running") return undefined;

    const tick = () => {
      if (segmentStartRef.current !== null) {
        setElapsedMs(accumulatedMsRef.current + (Date.now() - segmentStartRef.current));
      }
    };

    const intervalId = window.setInterval(tick, 50);
    tick();
    return () => window.clearInterval(intervalId);
  }, [status]);

  const start = useCallback(() => {
    const now = Date.now();
    accumulatedMsRef.current = 0;
    segmentStartRef.current = now;
    setStartedAtIso(new Date(now).toISOString());
    setElapsedMs(0);
    setStatus("running");
  }, []);

  const pause = useCallback(() => {
    if (status !== "running" || segmentStartRef.current === null) return;
    const total = accumulatedMsRef.current + (Date.now() - segmentStartRef.current);
    accumulatedMsRef.current = total;
    segmentStartRef.current = null;
    setElapsedMs(total);
    setStatus("paused");
  }, [status]);

  const resume = useCallback(() => {
    if (status !== "paused") return;
    segmentStartRef.current = Date.now();
    setStatus("running");
  }, [status]);

  const reset = useCallback(() => {
    segmentStartRef.current = null;
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
    setStartedAtIso(null);
    setStatus("idle");
  }, []);

  const stop = useCallback(() => {
    if (status === "idle" || status === "stopped") return;

    const totalMs =
      status === "running" && segmentStartRef.current !== null
        ? accumulatedMsRef.current + (Date.now() - segmentStartRef.current)
        : accumulatedMsRef.current;

    accumulatedMsRef.current = totalMs;
    segmentStartRef.current = null;
    setElapsedMs(totalMs);
    setStatus("stopped");
  }, [status]);

  const save = useCallback(() => {
    const now = Date.now();
    const totalMs =
      status === "running" && segmentStartRef.current !== null
        ? accumulatedMsRef.current + (now - segmentStartRef.current)
        : accumulatedMsRef.current;

    const durationSec = Math.round(totalMs / 1000);
    const saved =
      durationSec >= 1
        ? {
            id: `s-${now}`,
            label: description.trim() || "Focus session",
            startedAt: startedAtIso || new Date(now - durationSec * 1000).toISOString(),
            endedAt: new Date(now).toISOString(),
            durationSec,
          }
        : null;

    if (saved) {
      setSessions((prev) => [saved, ...prev]);
    }

    segmentStartRef.current = null;
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
    setStartedAtIso(null);
    setDescription("");
    setStatus("idle");

    return saved;
  }, [description, startedAtIso, status]);

  const deleteSession = useCallback((id) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearSessions = useCallback(() => {
    setSessions([]);
  }, []);

  const restoreSampleSessions = useCallback(() => {
    setSessions(createSampleSessions());
  }, []);

  const updatePrefs = useCallback((updates) => {
    setPrefs((prev) => ({ ...prev, ...updates }));
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const weekStart = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));

    let todaySec = 0;
    let todayCount = 0;
    let weekSec = 0;
    let weekCount = 0;

    for (const session of sessions) {
      const date = new Date(session.startedAt);
      if (isSameDay(date, now)) {
        todaySec += session.durationSec;
        todayCount += 1;
      }
      if (date >= weekStart) {
        weekSec += session.durationSec;
        weekCount += 1;
      }
    }

    return {
      todaySec,
      todayCount,
      weekSec,
      weekCount,
      totalCount: sessions.length,
    };
  }, [sessions]);

  const value = useMemo(
    () => ({
      sessions,
      prefs,
      updatePrefs,
      description,
      setDescription,
      status,
      elapsedMs,
      elapsedSec: Math.floor(elapsedMs / 1000),
      startedAtIso,
      start,
      pause,
      resume,
      stop,
      save,
      reset,
      deleteSession,
      clearSessions,
      restoreSampleSessions,
      stats,
    }),
    [
      sessions,
      prefs,
      updatePrefs,
      description,
      status,
      elapsedMs,
      startedAtIso,
      start,
      pause,
      resume,
      stop,
      save,
      reset,
      deleteSession,
      clearSessions,
      restoreSampleSessions,
      stats,
    ]
  );

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) {
    throw new Error("useTimer must be used within TimerProvider");
  }
  return ctx;
}
