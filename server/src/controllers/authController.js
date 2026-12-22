import User from "../models/User.js";
import { clearAuthCookie, setAuthCookie, signToken } from "../utils/token.js";

export async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = signToken(user._id.toString());
    setAuthCookie(res, token);

    return res.status(201).json({ user: user.toPublicJSON() });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMessage = Object.values(error.errors)[0]?.message || "Invalid input";
      return res.status(400).json({ message: firstMessage });
    }
    return next(error);
  }
}

export async function signin(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const matches = await user.comparePassword(password);
    if (!matches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user._id.toString());
    setAuthCookie(res, token);

    return res.status(200).json({ user: user.toPublicJSON() });
  } catch (error) {
    return next(error);
  }
}

export function logout(req, res) {
  clearAuthCookie(res);
  return res.status(200).json({ message: "Logged out successfully" });
}

export function getMe(req, res) {
  return res.status(200).json({ user: req.user.toPublicJSON() });
}

export async function updateProfile(req, res, next) {
  try {
    const { name, dailyGoalHours } = req.body || {};

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      req.user.name = trimmed;
    }

    if (dailyGoalHours !== undefined) {
      const parsed = Number(dailyGoalHours);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 16) {
        return res
          .status(400)
          .json({ message: "Daily goal must be between 1 and 16 hours" });
      }
      req.user.dailyGoalHours = Math.round(parsed);
    }

    await req.user.save();
    return res.status(200).json({ user: req.user.toPublicJSON() });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMessage = Object.values(error.errors)[0]?.message || "Invalid input";
      return res.status(400).json({ message: firstMessage });
    }
    return next(error);
  }
}
