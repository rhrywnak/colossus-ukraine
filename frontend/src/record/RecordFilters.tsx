import { recordSearch, type RecordQuery } from "../data/record.ts";
import type { StrikeFilter } from "../data/types.ts";
import { Pill, PillRow } from "../ui/Pill.tsx";

/** The Record's address for a choice: `/record` or `/record?filter=…&year=…`. */
function recordTo(filter: string | null, year: string | null): string {
  return `/record${recordSearch(filter, year)}`;
}

/**
 * The Record's two rows of pills: what was hit (All, then the filters from the data) and the
 * year (All years, then each year that has strikes). A pill keeps the other row's choice.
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
  return (
    <div className="mb-6 flex flex-col gap-3">
      <PillRow label="Filter by what was hit">
        <Pill to={recordTo(null, query.year)} current={filterKey === null} label="All" />
        {filters.map((filter) => (
          <Pill
            key={filter.key}
            to={recordTo(filter.key, query.year)}
            current={filterKey === filter.key}
            label={filter.label}
          />
        ))}
      </PillRow>
      <PillRow label="Filter by year">
        <Pill to={recordTo(filterKey, null)} current={query.year === null} label="All years" />
        {years.map((year) => (
          <Pill key={year} to={recordTo(filterKey, year)} current={query.year === year} label={year} />
        ))}
      </PillRow>
    </div>
  );
}
