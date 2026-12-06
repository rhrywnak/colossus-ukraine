import { newest } from "./select.ts";
import type { Strike, StrikeFilter } from "./types.ts";

/**
 * The Record's choices, as plain functions so each can be tested alone: which strikes a filter
 * covers, which years there are, and how the reader's choice is read from and written to the
 * URL (`?filter=children&year=2025`), so a filtered list can be shared and reloads the same.
 */

/** What the reader has chosen. `null` means "All" (or "All years"): no narrowing. */
export interface RecordQuery {
  filter: StrikeFilter | null;
  year: string | null;
}

/** True when `filter` covers `strike`: one of its categories, or children killed or injured. */
export function matches(strike: Strike, filter: StrikeFilter): boolean {
  return filter.categories.includes(strike.category.key) || (filter.children && strike.children > 0);
}

/** The year a strike happened, from its `YYYY-MM-DD` date. */
function yearOf(strike: Strike): string {
  return strike.date.slice(0, 4);
}

/** Every year that has a strike, newest first. */
export function strikeYears(strikes: Strike[]): string[] {
  return [...new Set(strikes.map(yearOf))].sort().reverse();
}

/**
 * The reader's choice from the URL. A filter or year the site does not have (a typo, an old
 * link) reads as "All", without an error.
 */
export function readRecordQuery(params: URLSearchParams, filters: StrikeFilter[], years: string[]): RecordQuery {
  const key = params.get("filter");
  const year = params.get("year");
  return {
    filter: filters.find((filter) => filter.key === key) ?? null,
    year: year !== null && years.includes(year) ? year : null,
  };
}

/** The search part of the URL for a choice: `""` for All and All years, so it is plain `/record`. */
export function recordSearch(filter: string | null, year: string | null): string {
  const params = new URLSearchParams();
  if (filter !== null) params.set("filter", filter);
  if (year !== null) params.set("year", year);
  const search = params.toString();
  return search === "" ? "" : `?${search}`;
}

/** The strikes the reader's choice covers, newest first. */
export function recordList(strikes: Strike[], { filter, year }: RecordQuery): Strike[] {
  const chosen = strikes.filter(
    (strike) => (filter === null || matches(strike, filter)) && (year === null || yearOf(strike) === year),
  );
  return newest(chosen, chosen.length);
}

/**
 * Where "Back to the Record" goes: `/record` with the search the reader came from, which the
 * Record's card links carry in the router's state (review D4: strike URLs stay plain). The state
 * comes from the browser's history, so it is checked: anything but a search string is ignored.
 */
export function backToRecord(state: unknown): string {
  const search =
    typeof state === "object" && state !== null && "search" in state && typeof state.search === "string"
      ? state.search
      : "";
  return search.startsWith("?") ? `/record${search}` : "/record";
}

/** "Showing 12 strikes", "Showing 1 strike". */
export function showing(count: number): string {
  return `Showing ${String(count)} ${count === 1 ? "strike" : "strikes"}`;
}

/** ", including 5 children", ", including 1 child", or nothing when no child was hurt. */
export function includingChildren(children: number): string {
  if (children === 0) return "";
  return `, including ${String(children)} ${children === 1 ? "child" : "children"}`;
}
