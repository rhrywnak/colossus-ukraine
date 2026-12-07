/**
 * "Back to the list" links that return to the list the reader came from, with its filters. A
 * list's card links carry the list's search (`?role=legislator`) in the router's state, so the
 * record pages keep plain URLs (R3 review D4).
 */

/**
 * The search carried in a page's router state, or `""`. The state comes from the browser's
 * history, so it is checked: anything but a search string (`?…`) is ignored.
 */
export function searchFrom(state: unknown): string {
  const search =
    typeof state === "object" && state !== null && "search" in state && typeof state.search === "string"
      ? state.search
      : "";
  return search.startsWith("?") ? search : "";
}

/** The list at `path` with the search the reader came from: `/voices?role=legislator`, or `/voices`. */
export function backTo(path: string, state: unknown): string {
  return `${path}${searchFrom(state)}`;
}
