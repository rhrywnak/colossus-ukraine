import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router";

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
 * The main nav. `NavLink` marks the current page with `aria-current="page"`, which screen
 * readers announce and index.css underlines. Only Home matches exactly (`end`), so a strike's
 * page under /record still marks The Record. On a phone the list scrolls sideways. The nav is
 * `relative` so each link's `offsetLeft` is measured from the list's own start.
 */
export function Nav({ className = "" }: { className?: string }) {
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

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
    <nav ref={navRef} aria-label="Main" className={`relative overflow-x-auto ${className}`}>
      {/* The padding leaves room for the focus ring, which the scroll box would otherwise clip. */}
      <ul className="flex gap-5 p-1 whitespace-nowrap lg:gap-7">
        {PAGES.map((page) => (
          <li key={page.to}>
            <NavLink
              to={page.to}
              end={page.to === "/"}
              className="nav-link relative inline-block py-2 font-display text-xs font-semibold tracking-[0.12em] text-muted uppercase hover:text-text aria-[current=page]:text-text"
            >
              {page.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
