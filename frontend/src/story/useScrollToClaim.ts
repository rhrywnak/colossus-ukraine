import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * Once the claims are on screen, brings the one the address names (`/story#c-07`) to the top
 * and moves focus to it, as a browser does for a plain anchor (review D5). The browser cannot do
 * it alone here: the claims arrive after the page first draws, so the anchor is not there yet.
 * It runs again on each navigation, so "Link to this claim" and the links from person pages land
 * too, even on the claim already in the address. The global `scroll-padding-top` keeps the claim
 * below the sticky header. The scroll is instant, so it needs no reduced-motion variant.
 *
 * `ids` is null while loading; a hash that names no claim (`#c-99`) does nothing.
 */
export function useScrollToClaim(ids: string[] | null): void {
  const { hash, key } = useLocation();
  const known = ids?.join(" ") ?? null;

  useEffect(() => {
    if (known === null || hash === "") return;
    // Claim ids are plain (`c-07`), so the hash is compared as it is, not decoded: a stray "%"
    // in a typed address must not throw and take the page down.
    const id = hash.slice(1);
    if (!known.split(" ").includes(id)) return;
    const target = document.getElementById(id);
    if (target === null) return;
    target.scrollIntoView({ block: "start" });
    target.focus({ preventScroll: true });
  }, [known, hash, key]);
}
