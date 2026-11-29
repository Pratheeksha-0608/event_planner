const pad = (n) => String(n).padStart(2, '0');

// Dates arrive from MongoDB as ISO strings; the first 10 characters are the calendar day
export const toDayKey = (value) => String(value).slice(0, 10);

export const dateKeyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayKey = () => dateKeyOf(new Date());

export const formatDate = (value) =>
  new Date(`${toDayKey(value)}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });

export const formatLongToday = () =>
  new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// "14:30" -> "2:30 PM"
export const formatTime = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
};

export const startOf = (occasion) => new Date(`${toDayKey(occasion.date)}T${occasion.startTime}:00`);

// Upcoming = still pending AND starts now or later
export const isUpcoming = (occasion) => occasion.status === 'Pending' && startOf(occasion) >= new Date();

export const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};
