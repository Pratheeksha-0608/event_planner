/**
 * Automatic priority ordering (the core feature):
 *   1. High before Medium before Low
 *   2. inside one priority: earliest date first
 *   3. same date: earliest start time first
 */
const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

// Works for Date objects and ISO strings: "2026-12-05T00:00:00.000Z" -> "2026-12-05"
const dayKey = (value) =>
  (value instanceof Date ? value.toISOString() : String(value)).slice(0, 10);

function compareOccasions(a, b) {
  const byPriority = (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
  if (byPriority !== 0) return byPriority;

  const dateA = dayKey(a.date);
  const dateB = dayKey(b.date);
  if (dateA !== dateB) return dateA < dateB ? -1 : 1;

  if (a.startTime !== b.startTime) return a.startTime < b.startTime ? -1 : 1;
  return String(a.title).localeCompare(String(b.title)); // stable tie-breaker
}

// Returns a NEW sorted array (never mutates the input)
const sortOccasions = (list) => [...list].sort(compareOccasions);

module.exports = { PRIORITY_RANK, compareOccasions, sortOccasions };
