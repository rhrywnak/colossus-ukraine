const DAY_MS = 86_400_000;

/** Midnight UTC of a `YYYY-MM-DD` date, in milliseconds. */
function utcDay(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/**
 * Whole calendar days from `from` to `to`, both `YYYY-MM-DD`: 0 on the same day, 1 the day
 * after. Both dates are read as UTC midnights, so a clock change or the reader's time zone
 * cannot add or lose a day.
 */
export function daysBetween(from: string, to: string): number {
  return Math.round((utcDay(to) - utcDay(from)) / DAY_MS);
}

/** The reader's own calendar day for `now`, as `YYYY-MM-DD`. */
export function isoDay(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-11-02" → "2 November 2026", as the site writes every date. */
export function formatDate(date: string): string {
  return DATE_FORMAT.format(new Date(utcDay(date)));
}

const COUNT_FORMAT = new Intl.NumberFormat("en-US");

/** 10000 → "10,000". */
export function formatCount(value: number): string {
  return COUNT_FORMAT.format(value);
}
