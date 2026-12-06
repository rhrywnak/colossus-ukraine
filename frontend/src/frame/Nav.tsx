import { type FocusEvent, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router";

import { type Edges, useScrollEdges } from "./useScrollEdges.ts";

/**
 * The six pages, in the order the reference gives. This list is fixed in code because the code
 * implements it: each entry is a route in routes.tsx.
 */
const PAGES = [
  { to: "/", label: "Home" },
  { to: "/record", label: "The Record" },
  { to: "/withheld", label: "Withheld" },
  { to: "/voices", label: "Public Voices" },
  { to: "/story", label: "The Changing Story" },
  { to: "/about", label: "About" },
] as const;

/**
 * Scrolls a nav link that takes keyboard focus fully into view: browsers leave a partly visible
 * one where it is, half under an edge fade. The nav's scroll padding keeps it clear of the fades.
 */
function revealFocused(event: FocusEvent<HTMLElement>) {
  event.target.scrollIntoView({ block: "nearest", inline: "nearest" });
}

/** The fades at each edge of the scrolling row: decoration, hidden from screen readers. */
function EdgeFades({ edges }: { edges: Edges }) {
  const fade = "pointer-events-none absolute inset-y-0 w-10 from-bar to-transparent transition-opacity";
  return (
    <>
      <span aria-hidden="true" className={`${fade} left-0 bg-linear-to-r ${edges.left ? "opacity-100" : "opacity-0"}`} />
      <span aria-hidden="true" className={`${fade} right-0 bg-linear-to-l ${edges.right ? "opacity-100" : "opacity-0"}`} />
    </>
  );
}

/**
 * The main nav. `NavLink` marks the current page with `aria-current="page"`, which screen
 * readers announce and index.css underlines in the bar's gold. Only Home matches exactly
 * (`end`), so a strike's page under /record still marks The Record. On a phone the list scrolls sideways. The nav is
 * `relative` so each link's `offsetLeft` is measured from the list's own start.
 *
 * While more links lie past an edge of the scrolling row, that edge fades into the bar, so the
 * reader can see the row goes on. The fades are decoration: hidden from screen readers and
 * letting clicks through.
 */
export function Nav({ className = "" }: { className?: string }) {
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const edges = useScrollEdges(navRef);

  // On a phone the current page may sit off-screen in the scrolling list: bring it to the
  // middle on every page change. Where the list fits (wider screens) this does nothing.
  // Measured again once the web fonts have loaded, since they change each link's width.
  useEffect(() => {
    let live = true;
    const centre = () => {
      const nav = navRef.current;
      const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
      if (live && nav && current) {
        nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
      }
    };
    centre();
    if ("fonts" in document) {
      void document.fonts.ready.then(centre);
    }
    return () => {
      live = false;
    };
  }, [pathname]);

  return (
    // `min-w-0` lets this box shrink in the header's row, so the nav scrolls inside it instead
    // of widening the page (a flex item will not shrink below its content without it).
    <div className={`relative min-w-0 ${className}`}>
      <nav ref={navRef} aria-label="Main" className="relative scroll-px-10 overflow-x-auto" onFocus={revealFocused}>
        {/* The padding leaves room for the focus ring, which the scroll box would otherwise clip. */}
        <ul className="flex gap-6 p-1 whitespace-nowrap">
          {PAGES.map((page) => (
            <li key={page.to}>
              <NavLink
                to={page.to}
                end={page.to === "/"}
                className="nav-link relative inline-block py-2 text-[15px] font-medium text-on-bar"
              >
                {page.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <EdgeFades edges={edges} />
    </div>
  );
}
