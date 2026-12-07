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
export function byId(a: string, b: string): number {
  return a.localeCompare(b, "en", { numeric: true });
}

/** The `n` newest records: latest date first, and on the same date the higher id first. */
export function newest<T extends { date: string; id: string }>(items: T[], n: number): T[] {
  return [...items]
    .sort((a, b) => b.date.localeCompare(a.date) || byId(b.id, a.id))
    .slice(0, n);
}

/**
 * The day a hold was released, if that day has come by `today`. A release date after today
 * (one announced ahead) does not count yet: until then the hold is still held.
 */
export function releasedBy(hold: Hold, today: string): string | undefined {
  return hold.releasedOn !== undefined && hold.releasedOn <= today ? hold.releasedOn : undefined;
}

/**
 * Holds in force on `today`: begun on or before it and not yet released, longest-held first. A
 * hold dated after today is left out rather than shown as held.
 */
export function ongoing(holds: Hold[], today: string): Hold[] {
  return holds
    .filter((hold) => releasedBy(hold, today) === undefined && hold.heldSince <= today)
    .sort((a, b) => a.heldSince.localeCompare(b.heldSince) || byId(a.id, b.id));
}

/** The civilians killed in confirmed strikes dated on or after `since` (`YYYY-MM-DD`). */
export function killedSince(strikes: Strike[], since: string): number {
  return strikes
    .filter((strike) => strike.date >= since && confirmed(strike))
    .reduce((total, strike) => total + strike.killed, 0);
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
): { since: string; killed: number } | null {
  const oldest = ongoing(holds, today)[0];
  if (oldest === undefined) return null;
  return { since: oldest.heldSince, killed: killedSince(strikes, oldest.heldSince) };
}
