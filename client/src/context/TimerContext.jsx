import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import api, { getApiErrorMessage } from "../api/client";
import { useAuth } from "./AuthContext";
import { isSameDay, startOfDay } from "../utils/time";

const TimerContext = createContext(null);

export function TimerProvider({ children }) {
  const { user } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("idle"); // idle | running | paused | stopped
  const [elapsedMs, setElapsedMs] = useState(0);
  const [startedAtIso, setStartedAtIso] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const segmentStartRef = useRef(null);
  const accumulatedMsRef = useRef(0);

  const fetchSessions = useCallback(async () => {
    if (!user) {
      setSessions([]);
      return;
    }
    setSessionsLoading(true);
    try {
      const res = await api.get("/sessions");
      setSessions(res.data.sessions || []);
    } catch {
      // Keep current list on transient fetch failure
    } finally {
      setSessionsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchSessions();
    } else {
      setSessions([]);
      segmentStartRef.current = null;
      accumulatedMsRef.current = 0;
      setElapsedMs(0);
      setStartedAtIso(null);
      setDescription("");
      setStatus("idle");
      setSaveError("");
    }
  }, [user, fetchSessions]);

  useEffect(() => {
    if (status !== "running") return undefined;

    const tick = () => {
      if (segmentStartRef.current !== null) {
        setElapsedMs(
          accumulatedMsRef.current + (Date.now() - segmentStartRef.current)
        );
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
    setSaveError("");
    setStatus("running");
  }, []);

  const pause = useCallback(() => {
    if (status !== "running" || segmentStartRef.current === null) return;
    const total =
      accumulatedMsRef.current + (Date.now() - segmentStartRef.current);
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

  const reset = useCallback(() => {
    segmentStartRef.current = null;
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
    setStartedAtIso(null);
    setSaveError("");
    setStatus("idle");
  }, []);

  const save = useCallback(async () => {
    const now = Date.now();
    const totalMs =
      status === "running" && segmentStartRef.current !== null
        ? accumulatedMsRef.current + (now - segmentStartRef.current)
        : accumulatedMsRef.current;

    const durationSec = Math.round(totalMs / 1000);
    if (durationSec < 1) return null;

    setSaving(true);
    setSaveError("");
    try {
      const res = await api.post("/sessions", {
        label: description.trim() || "Focus session",
        durationSec,
        startedAt:
          startedAtIso || new Date(now - durationSec * 1000).toISOString(),
        endedAt: new Date(now).toISOString(),
      });

      const created = res.data.session;
      setSessions((prev) => [created, ...prev]);

      segmentStartRef.current = null;
      accumulatedMsRef.current = 0;
      setElapsedMs(0);
      setStartedAtIso(null);
      setDescription("");
      setStatus("idle");

      return created;
    } catch (err) {
      setSaveError(getApiErrorMessage(err, "Could not save session."));
      return null;
    } finally {
      setSaving(false);
    }
  }, [description, startedAtIso, status]);

  const deleteSession = useCallback(async (id) => {
    try {
      await api.delete(`/sessions/${id}`);
      setSessions((prev) => prev.filter((item) => item.id !== id));
    } catch {
      // Refresh list if delete failed so UI matches server
      fetchSessions();
    }
  }, [fetchSessions]);

  const stats = useMemo(() => {
    const now = new Date();
    const weekStart = startOfDay(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)
    );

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

  const prefs = useMemo(
    () => ({
      displayName: user?.name || "Sakshi",
      dailyGoalHours: user?.dailyGoalHours ?? 4,
    }),
    [user]
  );

  const value = useMemo(
    () => ({
      sessions,
      sessionsLoading,
      fetchSessions,
      prefs,
      description,
      setDescription,
      status,
      saving,
      saveError,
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
      stats,
    }),
    [
      sessions,
      sessionsLoading,
      fetchSessions,
      prefs,
      description,
      status,
      saving,
      saveError,
      elapsedMs,
      startedAtIso,
      start,
      pause,
      resume,
      stop,
      save,
      reset,
      deleteSession,
      stats,
    ]
  );

  return (
    <TimerContext.Provider value={value}>{children}</TimerContext.Provider>
  );
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) {
    throw new Error("useTimer must be used within TimerProvider");
  }
  return ctx;
}
