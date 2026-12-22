import mongoose from "mongoose";
import TimeSession from "../models/TimeSession.js";

export async function createSession(req, res, next) {
  try {
    const { label, durationSec, startedAt, endedAt } = req.body || {};

    const parsedDuration = Math.round(Number(durationSec));
    if (!Number.isFinite(parsedDuration) || parsedDuration < 1) {
      return res
        .status(400)
        .json({ message: "Duration must be at least 1 second" });
    }

    const start = startedAt ? new Date(startedAt) : new Date(Date.now() - parsedDuration * 1000);
    const end = endedAt ? new Date(endedAt) : new Date();

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: "Invalid session timestamps" });
    }

    const cleanedLabel =
      typeof label === "string" && label.trim()
        ? label.trim().slice(0, 120)
        : "Focus session";

    const session = await TimeSession.create({
      user: req.user._id,
      label: cleanedLabel,
      durationSec: parsedDuration,
      startedAt: start,
      endedAt: end,
    });

    return res.status(201).json({ session: session.toPublicJSON() });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMessage =
        Object.values(error.errors)[0]?.message || "Invalid session data";
      return res.status(400).json({ message: firstMessage });
    }
    return next(error);
  }
}

export async function getSessions(req, res, next) {
  try {
    const docs = await TimeSession.find({ user: req.user._id })
      .sort({ startedAt: -1 })
      .limit(200);

    return res.status(200).json({
      sessions: docs.map((doc) => doc.toPublicJSON()),
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteSession(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const deleted = await TimeSession.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Session not found" });
    }

    return res.status(200).json({ message: "Session deleted" });
  } catch (error) {
    return next(error);
  }
}
