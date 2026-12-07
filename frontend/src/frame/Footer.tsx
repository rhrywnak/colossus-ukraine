import { Link } from "react-router";

import { DataAsOf } from "./DataAsOf.tsx";

/**
 * The foot of every page: three links, each to its section of About, then the date the data is
 * as of.
 */
export function Footer() {
  const link = "underline decoration-hairline underline-offset-4 hover:text-text";
  return (
    <footer className="mt-16 border-t border-hairline">
      <ul className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-2 px-4 py-8 text-sm text-muted sm:px-6">
        <li>
          <Link to="/about#publisher" className={link}>
            Published by Roman Hrywnak
          </Link>
        </li>
        <li>
          <Link to="/about#checks" className={link}>
            How we check facts
          </Link>
        </li>
        <li>
          <Link to="/about#report" className={link}>
            Report an error
          </Link>
        </li>
        <DataAsOf />
      </ul>
    </footer>
  );
}
