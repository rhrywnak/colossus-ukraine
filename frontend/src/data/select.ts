import type { Hold, Strike } from "./types.ts";

/**
 * The choices Home makes from the data, as plain functions so each can be tested alone.
 */

/**
 * A strike counts as confirmed when its sources come from at least two different outlets.
 * Worked out from the sources rather than stored, so the two can never disagree.
 */
export function confirmed(strike: Strike): boolean {
  return new Set(strike.sources.map((source) => source.outlet)).size >= 2;
}

/** Compares ids by their numbers too, so ST-100 comes after ST-99. */
function byId(a: string, b: string): number {
  return a.localeCompare(b, "en", { numeric: true });
}

/** The `n` newest records: latest date first, and on the same date the higher id first. */
export function newest<T extends { date: string; id: string }>(items: T[], n: number): T[] {
  return [...items]
    .sort((a, b) => b.date.localeCompare(a.date) || byId(b.id, a.id))
    .slice(0, n);
}

/**
 * Holds in force on `today`: begun on or before it and not released, longest-held first. A hold
 * dated after today is left out rather than shown as held.
 */
export function ongoing(holds: Hold[], today: string): Hold[] {
  return holds
    .filter((hold) => hold.releasedOn === undefined && hold.heldSince <= today)
    .sort((a, b) => a.heldSince.localeCompare(b.heldSince) || byId(a.id, b.id));
}

/** The confirmed strikes dated on or after `since` (`YYYY-MM-DD`). */
function countedSince(strikes: Strike[], since: string): Strike[] {
  return strikes.filter((strike) => strike.date >= since && confirmed(strike));
}

/** The civilians killed in confirmed strikes dated on or after `since`. */
export function killedSince(strikes: Strike[], since: string): number {
  return countedSince(strikes, since).reduce((total, strike) => total + strike.killed, 0);
}

/**
 * The period Home's same-period figure covers: from the day the longest current hold began,
 * with the civilians killed in confirmed strikes since then. `null` when nothing is held.
 * It states dates and a count only; nothing here links a hold to a death.
 */
export function samePeriod(
  holds: Hold[],
  strikes: Strike[],
  today: string,
): { since: string; killed: number; sample: boolean } | null {
  const oldest = ongoing(holds, today)[0];
  if (oldest === undefined) return null;
  const counted = countedSince(strikes, oldest.heldSince);
  return {
    since: oldest.heldSince,
    killed: counted.reduce((total, strike) => total + strike.killed, 0),
    sample: counted.some((strike) => strike.sample),
  };
}
