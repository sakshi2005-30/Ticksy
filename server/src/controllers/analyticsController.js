import TimeSession from "../models/TimeSession.js";

const VALID_RANGES = new Set(["daily", "weekly", "monthly"]);

function toLocalDate(utcNow, tzOffsetMin) {
  return new Date(utcNow.getTime() - tzOffsetMin * 60 * 1000);
}

function getLocalDayKey(localDate) {
  const y = localDate.getUTCFullYear();
  const m = String(localDate.getUTCMonth() + 1).padStart(2, "0");
  const d = String(localDate.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatMonthDayFromKey(dayKey) {
  const [y, m, d] = dayKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatWeekdayFromKey(dayKey) {
  const [y, m, d] = dayKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function getLastNLocalDayKeys(localNow, days) {
  const keys = [];
  const base = Date.UTC(
    localNow.getUTCFullYear(),
    localNow.getUTCMonth(),
    localNow.getUTCDate()
  );
  for (let i = days - 1; i >= 0; i -= 1) {
    const dt = new Date(base - i * 24 * 60 * 60 * 1000);
    keys.push(getLocalDayKey(dt));
  }
  return keys;
}

export async function getAnalytics(req, res, next) {
  try {
    const range = VALID_RANGES.has(req.query.range)
      ? req.query.range
      : "weekly";

    const parsedOffset = Number(req.query.tzOffset);
    const tzOffsetMin = Number.isFinite(parsedOffset)
      ? Math.max(-840, Math.min(840, Math.trunc(parsedOffset)))
      : 0;
    const tzOffsetMs = tzOffsetMin * 60 * 1000;

    const now = new Date();
    const localNow = toLocalDate(now, tzOffsetMin);
    const todayKey = getLocalDayKey(localNow);
    const currentLocalHour = localNow.getUTCHours();

    // Fetch up to 30 local days of sessions in one aggregation so we can serve
    // the requested range + 7-day comparison + best day cleanly.
    const thirtyDayKeys = getLastNLocalDayKeys(localNow, 30);
    const [sy, sm, sd] = thirtyDayKeys[0].split("-").map(Number);
    const thirtyDaysStartUtc = new Date(Date.UTC(sy, sm - 1, sd) + tzOffsetMs);

    const [dailyBuckets, hourlyTodayBuckets] = await Promise.all([
      TimeSession.aggregate([
        {
          $match: {
            user: req.user._id,
            startedAt: { $gte: thirtyDaysStartUtc },
          },
        },
        {
          $addFields: {
            localStartedAt: { $subtract: ["$startedAt", tzOffsetMs] },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$localStartedAt" },
            },
            seconds: { $sum: "$durationSec" },
            count: { $sum: 1 },
          },
        },
      ]),
      range === "daily"
        ? TimeSession.aggregate([
            {
              $match: {
                user: req.user._id,
                startedAt: {
                  $gte: new Date(
                    Date.UTC(
                      localNow.getUTCFullYear(),
                      localNow.getUTCMonth(),
                      localNow.getUTCDate()
                    ) + tzOffsetMs
                  ),
                },
              },
            },
            {
              $addFields: {
                localStartedAt: { $subtract: ["$startedAt", tzOffsetMs] },
              },
            },
            {
              $group: {
                _id: { $hour: "$localStartedAt" },
                seconds: { $sum: "$durationSec" },
                count: { $sum: 1 },
              },
            },
          ])
        : Promise.resolve([]),
    ]);

    const dayMap = new Map(
      dailyBuckets.map((b) => [b._id, { seconds: b.seconds, count: b.count }])
    );

    const weekKeys = thirtyDayKeys.slice(-7);
    const weeklyActivity = weekKeys.map((key) => {
      const entry = dayMap.get(key) || { seconds: 0, count: 0 };
      return {
        dateKey: key,
        label: formatWeekdayFromKey(key),
        fullDate: formatMonthDayFromKey(key),
        seconds: entry.seconds,
        hours: Number((entry.seconds / 3600).toFixed(2)),
        isToday: key === todayKey,
      };
    });

    let chartData = [];
    let unit = "hours";
    let totalSec = 0;
    let sessionCount = 0;
    let activeKeys = weekKeys;

    if (range === "daily") {
      unit = "minutes";
      activeKeys = [todayKey];
      const hourMap = new Map(
        hourlyTodayBuckets.map((b) => [
          b._id,
          { seconds: b.seconds, count: b.count },
        ])
      );

      chartData = Array.from({ length: 24 }, (_, hour) => {
        const entry = hourMap.get(hour) || { seconds: 0, count: 0 };
        totalSec += entry.seconds;
        sessionCount += entry.count;
        return {
          label: hour % 3 === 0 ? `${String(hour).padStart(2, "0")}:00` : "",
          tooltipLabel: `${String(hour).padStart(2, "0")}:00 – ${String(
            (hour + 1) % 24
          ).padStart(2, "0")}:00`,
          seconds: entry.seconds,
          count: entry.count,
          value: Math.round(entry.seconds / 60),
          isHighlight: hour === currentLocalHour,
        };
      });
    } else if (range === "weekly") {
      activeKeys = weekKeys;
      chartData = weekKeys.map((key) => {
        const entry = dayMap.get(key) || { seconds: 0, count: 0 };
        totalSec += entry.seconds;
        sessionCount += entry.count;
        return {
          label: formatWeekdayFromKey(key),
          tooltipLabel: `${formatWeekdayFromKey(key)}, ${formatMonthDayFromKey(key)}`,
          seconds: entry.seconds,
          count: entry.count,
          value: Number((entry.seconds / 3600).toFixed(2)),
          isHighlight: key === todayKey,
        };
      });
    } else {
      activeKeys = thirtyDayKeys;
      chartData = thirtyDayKeys.map((key, idx) => {
        const entry = dayMap.get(key) || { seconds: 0, count: 0 };
        totalSec += entry.seconds;
        sessionCount += entry.count;
        return {
          label:
            idx % 5 === 0 || idx === thirtyDayKeys.length - 1
              ? formatMonthDayFromKey(key)
              : "",
          tooltipLabel: `${formatWeekdayFromKey(key)}, ${formatMonthDayFromKey(key)}`,
          seconds: entry.seconds,
          count: entry.count,
          value: Number((entry.seconds / 3600).toFixed(2)),
          isHighlight: key === todayKey,
        };
      });
    }

    const avgSec = sessionCount > 0 ? Math.round(totalSec / sessionCount) : 0;

    // For daily view, rank active days from the last 30 days; otherwise within range
    const keysForRanking = range === "daily" ? thirtyDayKeys : activeKeys;
    const topDays = keysForRanking
      .map((key) => {
        const entry = dayMap.get(key);
        if (!entry || entry.seconds <= 0) return null;
        return {
          dateKey: key,
          weekday: formatWeekdayFromKey(key),
          monthDay: formatMonthDayFromKey(key),
          seconds: entry.seconds,
          count: entry.count,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.seconds - a.seconds)
      .slice(0, 6);

    const bestDay = topDays[0] || null;

    return res.status(200).json({
      range,
      unit,
      totalSec,
      sessionCount,
      avgSec,
      bestDay,
      topDays,
      chartData,
      weeklyActivity,
    });
  } catch (error) {
    return next(error);
  }
}
