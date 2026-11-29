// Same rule as backend/src/utils/sortOccasions.js:
// High > Medium > Low, then nearest date, then earliest start time.
// The frontend re-applies it after every local change so the UI re-orders instantly,
// even before the next fetch from the server.
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

const dayKey = (value) => String(value).slice(0, 10); // "2026-12-05T00:00:00Z" -> "2026-12-05"

export function compareOccasions(a, b) {
  const byPriority = (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
  if (byPriority !== 0) return byPriority;

  const dateA = dayKey(a.date);
  const dateB = dayKey(b.date);
  if (dateA !== dateB) return dateA < dateB ? -1 : 1;

  if (a.startTime !== b.startTime) return a.startTime < b.startTime ? -1 : 1;
  return String(a.title).localeCompare(String(b.title));
}

export const sortOccasions = (list) => [...list].sort(compareOccasions);

// Plain chronological order (used by the "Date" sort options)
export const compareByDate = (a, b) =>
  `${dayKey(a.date)} ${a.startTime}`.localeCompare(`${dayKey(b.date)} ${b.startTime}`);
