import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * Once the page's anchors are on screen, brings the one the address names (`/story#c-07`,
 * `/about#report`) to the top and moves focus to it, as a browser does for a plain anchor (R6
 * review D5). The browser cannot do it alone here: the anchors arrive after the page first draws
 * (a claim, a counter's line), so the target is not there yet. It runs again on each navigation,
 * so a link to an anchor lands even when that anchor is already in the address. The global
 * `scroll-padding-top` keeps the target below the sticky header. The scroll is instant, so it
 * needs no reduced-motion variant.
 *
 * Each target needs `tabIndex={-1}`, so it can take focus without becoming a tab stop. One hook
 * serves the Changing Story and About (R7), so both pages land the same way.
 *
 * `ids` is the page's anchors, or null while it loads; a hash that names none (`#c-99`) does
 * nothing.
 *
 * The effect depends on `known`, a string, not on `ids`, an array: a new array with the same ids
 * on each render would otherwise run the effect again and pull focus back on every render.
 */
export function useScrollToAnchor(ids: string[] | null): void {
  const { hash, key } = useLocation();
  const known = ids?.join(" ") ?? null;

  useEffect(() => {
    if (known === null || hash === "") return;
    // Ids are plain (`c-07`, `figure-elderly`), so the hash is compared as it is, not decoded: a
    // stray "%" in a typed address must not throw and take the page down.
    const id = hash.slice(1);
    if (!known.split(" ").includes(id)) return;
    const target = document.getElementById(id);
    if (target === null) return;
    target.scrollIntoView({ block: "start" });
    target.focus({ preventScroll: true });
  }, [known, hash, key]);
}
