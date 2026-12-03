export function formatISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO(now = new Date()) {
  return formatISODate(now);
}

export function parseISODate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function isISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const date = parseISODate(value);
  return formatISODate(date) === value;
}

export function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfWeek(date) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const weekday = next.getDay();
  const mondayOffset = weekday === 0 ? 6 : weekday - 1;
  next.setDate(next.getDate() - mondayOffset);
  return next;
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function eachDate(fromISO, toISO) {
  if (!isISODate(fromISO) || !isISODate(toISO) || fromISO > toISO) return [];
  const dates = [];
  let cursor = parseISODate(fromISO);
  const end = toISO;
  while (formatISODate(cursor) <= end) {
    dates.push(formatISODate(cursor));
    cursor = addDays(cursor, 1);
    if (dates.length > 4000) break;
  }
  return dates;
}

export function formatDisplayDate(iso) {
  if (!isISODate(iso)) return '';
  return parseISODate(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatMonth(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(String(monthKey || ''))) return '';
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatTimestamp(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function currentMonthKey(now = new Date()) {
  return todayISO(now).slice(0, 7);
}

export function periodRange(preset, now = new Date()) {
  const today = todayISO(now);
  if (preset === 'today') return { from: today, to: today };
  if (preset === 'week') return { from: formatISODate(startOfWeek(now)), to: today };
  if (preset === 'year') return { from: `${now.getFullYear()}-01-01`, to: today };
  return { from: formatISODate(startOfMonth(now)), to: today };
}
