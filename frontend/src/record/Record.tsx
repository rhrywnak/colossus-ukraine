import { Link, useSearchParams } from "react-router";

import { listStrikeFilters, listStrikes } from "../data/data.ts";
import { readRecordQuery, recordList, recordSearch, showing, strikeYears } from "../data/record.ts";
import type { Strike, StrikeFilter } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { PageHeading } from "../pages/PageHeading.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { RecordFilters } from "./RecordFilters.tsx";
import { StrikeCard } from "./StrikeCard.tsx";

/** What the Record needs: every strike, and the filters its pills offer. */
export interface RecordData {
  strikes: Strike[];
  filters: StrikeFilter[];
}

const loadRecord = async (): Promise<RecordData> => {
  const [strikes, filters] = await Promise.all([listStrikes(), listStrikeFilters()]);
  return { strikes, filters };
};

/** The pills, the count line and the list (or the "no match" line) for the reader's choice. */
function RecordList({ strikes, filters }: RecordData) {
  const [params] = useSearchParams();
  const years = strikeYears(strikes);
  const query = readRecordQuery(params, filters, years);
  const shown = recordList(strikes, query);
  // The choice as the page understands it (unknown values dropped), carried to each strike page.
  const search = recordSearch(query.filter?.key ?? null, query.year);

  return (
    <>
      <RecordFilters filters={filters} years={years} query={query} />
      {/* A status region, so a screen reader hears the new count when a pill changes the list. */}
      <p role="status" className="mb-4 font-mono text-xs text-muted">
        {showing(shown.length)}
      </p>
      {shown.length === 0 ? (
        <p className="text-muted">
          No strikes match these filters.{" "}
          <Link to="/record" className="font-medium text-accent underline underline-offset-4">
            Show all strikes
          </Link>
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((strike) => (
            <li key={strike.id}>
              <StrikeCard strike={strike} search={search} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** The Record (`/record`): every strike, newest first, narrowed by the pills in the URL. */
export function Record({ load = loadRecord }: { load?: () => Promise<RecordData> }) {
  const state = useLoad(load);
  return (
    <>
      <PageHeading
        title="The Record"
        line="Attacks on civilians, each with its sources. A strike is counted in the totals once two independent sources confirm it."
      />
      <Loaded
        state={state}
        loading="Loading the Record…"
        failed="The Record could not be loaded"
        empty="No strikes in the Record yet."
        isEmpty={(data) => data.strikes.length === 0}
      >
        {(data) => <RecordList strikes={data.strikes} filters={data.filters} />}
      </Loaded>
    </>
  );
}
