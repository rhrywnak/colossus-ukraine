import { byId, confirmed, releasedBy } from "./select.ts";
import { daysBetween, formatCount } from "./time.ts";
import type { Hold, Strike } from "./types.ts";

/**
 * The choices the Withheld pages make from the data, as plain functions so each can be tested
 * alone with a fixed today. They state dates and day counts only: nothing here links a hold to
 * a strike beyond both falling in the same dates.
 */

/**
 * "Held for 214 days"; "Held for 1 day"; "Held since today" on the day it began. Holds dated
 * after today never get here (`ongoing` and `hasBegun` leave them out).
 */
export function heldFor(days: number): string {
  if (days === 0) return "Held since today";
  return days === 1 ? "Held for 1 day" : `Held for ${formatCount(days)} days`;
}

/**
 * The last day a hold covers: the day it was released, or today while it is still held. So an
 * ongoing hold's count grows each day and a released one's stays fixed.
 */
export function heldUntil(hold: Hold, today: string): string {
  return releasedBy(hold, today) ?? today;
}

/** Whole days a hold has lasted (see `heldUntil`). */
export function heldDays(hold: Hold, today: string): number {
  return daysBetween(hold.heldSince, heldUntil(hold, today));
}

/**
 * Whether a hold has begun by `today`. A hold dated after today is a data mistake (a hold is
 * recorded once it has happened), so the pages leave it out rather than count days before it.
 */
export function hasBegun(hold: Hold, today: string): boolean {
  return hold.heldSince <= today;
}

/**
 * Logs, for whoever runs the site, each hold dated after today, naming it, so a data mistake is
 * seen in development rather than only missing from the page (review D5).
 */
export function warnNotBegun(holds: Hold[], today: string): void {
  for (const hold of holds) {
    if (!hasBegun(hold, today)) {
      console.warn(`Hold ${hold.id} starts on ${hold.heldSince}, after today (${today}); it is not shown.`);
    }
  }
}

/** Holds released by today, the latest release first (a release dated after today waits). */
export function released(holds: Hold[], today: string): Hold[] {
  return holds
    .filter((hold) => releasedBy(hold, today) !== undefined && hasBegun(hold, today))
    .sort((a, b) => (b.releasedOn ?? "").localeCompare(a.releasedOn ?? "") || byId(b.id, a.id));
}

/** The Withheld page's count line: "4 ongoing · 1 released". */
export function withheldCount(ongoing: number, releasedCount: number): string {
  return `${String(ongoing)} ongoing · ${String(releasedCount)} released`;
}

/** A strike on a hold's timeline, with its place along the span from 0 (start) to 1 (end). */
export interface TimelineStrike {
  strike: Strike;
  at: number;
}

/**
 * The Record's confirmed (two-source) strikes dated within a hold's span, both ends included,
 * oldest first, each placed along the span. A one-day span puts every strike at 0, so it never
 * divides by zero. Only dates are compared: this says when, never why.
 */
export function strikesDuring(hold: Hold, strikes: Strike[], today: string): TimelineStrike[] {
  const end = heldUntil(hold, today);
  const span = daysBetween(hold.heldSince, end);
  return strikes
    .filter((strike) => strike.date >= hold.heldSince && strike.date <= end && confirmed(strike))
    .sort((a, b) => a.date.localeCompare(b.date) || byId(a.id, b.id))
    .map((strike) => ({
      strike,
      at: span === 0 ? 0 : daysBetween(hold.heldSince, strike.date) / span,
    }));
}
