const DAY = 24 * 60 * 60 * 1000;

function utc(value: string): number {
  const [y, m, d] = value.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Whole days between two YYYY-MM-DD dates. */
export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / DAY);
}

/** The next yearly anniversary on or after `today`, as YYYY-MM-DD. */
export function nextAnniversary(start: string, today: string): string {
  const [, month, day] = start.split("-");
  const year = Number(today.slice(0, 4));
  const startYear = Number(start.slice(0, 4));
  let next = `${Math.max(year, startYear + 1)}-${month}-${day}`;
  if (next < today) next = `${year + 1}-${month}-${day}`;
  return next;
}

/** "3 months ago" style label if `date` falls on the same day of an earlier month as `today`, else null. */
export function sameDayAgo(date: string, today: string): string | null {
  if (date >= today || date.slice(8) !== today.slice(8)) return null;
  const months =
    (Number(today.slice(0, 4)) - Number(date.slice(0, 4))) * 12 +
    (Number(today.slice(5, 7)) - Number(date.slice(5, 7)));
  if (months <= 0) return null;
  if (months % 12 === 0) {
    const years = months / 12;
    return years === 1 ? "1 year ago" : `${years} years ago`;
  }
  return months === 1 ? "1 month ago" : `${months} months ago`;
}