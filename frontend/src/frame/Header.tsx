import { Link } from "react-router";

import { Nav } from "./Nav.tsx";
import { ThemeSwitch } from "./ThemeSwitch.tsx";
import { useScrolled } from "./useScrolled.ts";

/**
 * The top of every page: the blue-over-gold stripe, then one row with the mark and wordmark on
 * the left and the nav and theme switch on the right. Sticky, with no border; a soft shadow
 * appears once the reader scrolls. Below `md` the nav takes its own row under the wordmark.
 */
export function Header() {
  const scrolled = useScrolled();

  return (
    <header
      className={`sticky top-0 z-30 bg-page transition-shadow ${scrolled ? "shadow-md shadow-black/10" : ""}`}
    >
      <div aria-hidden="true" className="flex h-1 flex-col">
        <div className="flex-1 bg-flag-blue" />
        <div className="flex-1 bg-flag-gold" />
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 px-4 pt-3 sm:px-6 md:flex-nowrap md:py-3">
        <Link
          to="/"
          aria-label="The Living Ledger, home"
          className="flex shrink-0 items-center gap-3 py-1 font-display text-sm font-semibold tracking-[0.12em] text-text uppercase"
        >
          <span aria-hidden="true" className="flex h-[22px] w-[22px] flex-col overflow-hidden rounded-sm">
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
