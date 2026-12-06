import { Link } from "react-router";

import { Nav } from "./Nav.tsx";
import { ThemeSwitch } from "./ThemeSwitch.tsx";
import { useScrolled } from "./useScrolled.ts";

/**
 * The top of every page: a graphite bar (option C of the R1 design preview). On the left, the
 * Ukrainian flag and the wordmark; on the right, the nav and the theme switch. Sticky, with a
 * soft shadow once the reader scrolls. In dark mode a faint white edge keeps the bar apart from
 * the page. Inside the bar the accent is gold in both themes, so the current-page underline and
 * the focus ring show on the dark background. Below `md` the nav takes its own row in the bar.
 */
export function Header() {
  const scrolled = useScrolled();

  return (
    <header
      className={`sticky top-0 z-30 border-b border-bar-edge bg-bar text-on-bar transition-shadow [--accent:var(--bar-accent)] ${scrolled ? "shadow-md shadow-black/20" : ""}`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 pt-3 sm:px-6 md:flex-nowrap md:py-3">
        <Link
          to="/"
          aria-label="The Living Ledger, home"
          className="flex shrink-0 items-center gap-3 py-1 text-xl font-semibold whitespace-nowrap"
        >
          {/* The Ukrainian flag in its own proportions (3:2), with a faint edge for the dark bar. */}
          <span
            aria-hidden="true"
            className="flex h-5 w-[30px] flex-col overflow-hidden rounded-[3px] ring-1 ring-white/25"
          >
            <span className="flex-1 bg-flag-blue" />
            <span className="flex-1 bg-flag-gold" />
          </span>
          The Living Ledger
        </Link>
        <Nav className="order-last -mx-1 w-full md:order-none md:ml-auto md:w-auto" />
        <div className="ml-auto md:ml-0">
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}
