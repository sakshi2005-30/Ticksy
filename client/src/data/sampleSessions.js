function makeSession(id, label, daysAgo, startHour, startMinute, durationMinutes) {
  const start = new Date();
  start.setDate(start.getDate() - daysAgo);
  start.setHours(startHour, startMinute, 0, 0);

  const durationSec = durationMinutes * 60;
  const end = new Date(start.getTime() + durationSec * 1000);

  return {
    id,
    label,
    startedAt: start.toISOString(),
    endedAt: end.toISOString(),
    durationSec,
  };
}

export function createSampleSessions() {
  return [
    makeSession("s-1", "API integration & testing", 0, 9, 15, 52),
    makeSession("s-2", "DSA practice — binary trees", 0, 11, 0, 68),
    makeSession("s-3", "Database schema notes", 1, 10, 20, 45),
    makeSession("s-4", "React component refactoring", 1, 14, 10, 80),
    makeSession("s-5", "Reading system design chapter", 2, 8, 45, 55),
    makeSession("s-6", "Frontend layout wireframing", 2, 16, 0, 70),
    makeSession("s-7", "DSA practice — dynamic programming", 3, 9, 30, 95),
    makeSession("s-8", "Project README & planning", 4, 13, 15, 38),
    makeSession("s-9", "Express middleware review", 5, 10, 0, 62),
    makeSession("s-10", "Weekly study review", 6, 15, 30, 48),
    makeSession("s-11", "SQL & MongoDB aggregation notes", 8, 11, 15, 74),
    makeSession("s-12", "Algorithm revision set", 11, 9, 0, 66),
    makeSession("s-13", "UI typography exploration", 14, 14, 40, 42),
    makeSession("s-14", "Node.js async patterns", 18, 10, 10, 58),
    makeSession("s-15", "Mock interview prep", 23, 16, 0, 85),
  ];
}
