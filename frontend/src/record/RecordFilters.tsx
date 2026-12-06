import { Link } from "react-router";

import { recordSearch, type RecordQuery } from "../data/record.ts";
import type { StrikeFilter } from "../data/types.ts";

// Only the border animates (on hover): a colour transition would also fade the focus ring in.
const PILL =
  "inline-block rounded-full border px-3.5 py-1.5 text-sm font-medium transition-[border-color] motion-reduce:transition-none";
const OFF = "border-hairline bg-card text-text hover:border-accent";
// The accent fill with the card colour on it: white on blue in light mode, graphite on gold in dark.
const ON = "border-accent bg-accent text-card";

/** One pill: a link to its choice, marked `aria-current` (and filled) when it is the one shown. */
function Pill({ to, current, mono = false, label }: { to: string; current: boolean; mono?: boolean; label: string }) {
  return (
    <li>
      <Link
        to={to === "" ? "/record" : `/record${to}`}
        aria-current={current ? "true" : undefined}
        className={`${PILL} ${current ? ON : OFF} ${mono ? "font-mono" : ""}`}
      >
        {label}
      </Link>
    </li>
  );
}

/**
 * The Record's two rows of pills: what was hit (All, then the filters from the data) and the
 * year (All years, then each year that has strikes). Each pill is a plain link to its URL, so
 * the keyboard reaches it, it can be opened in a new tab, and reloading keeps the choice. A
 * pill keeps the other row's choice.
 */
export function RecordFilters({
  filters,
  years,
  query,
}: {
  filters: StrikeFilter[];
  years: string[];
  query: RecordQuery;
}) {
  const filterKey = query.filter?.key ?? null;
  const row = "flex flex-wrap gap-2";
  return (
    <div className="mb-6 flex flex-col gap-3">
      <div role="group" aria-label="Filter by what was hit">
        <ul className={row}>
          <Pill to={recordSearch(null, query.year)} current={filterKey === null} label="All" />
          {filters.map((filter) => (
            <Pill
              key={filter.key}
              to={recordSearch(filter.key, query.year)}
              current={filterKey === filter.key}
              label={filter.label}
            />
          ))}
        </ul>
      </div>
      <div role="group" aria-label="Filter by year">
        <ul className={row}>
          <Pill to={recordSearch(filterKey, null)} current={query.year === null} label="All years" />
          {years.map((year) => (
            <Pill key={year} to={recordSearch(filterKey, year)} current={query.year === year} mono label={year} />
          ))}
        </ul>
      </div>
    </div>
  );
}
