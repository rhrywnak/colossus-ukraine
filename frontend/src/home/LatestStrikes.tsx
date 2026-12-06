import { Link } from "react-router";

import { listStrikes } from "../data/data.ts";
import { confirmed, newest } from "../data/select.ts";
import { formatCount, formatDate } from "../data/time.ts";
import type { Strike } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { CARD_LINK } from "../ui/card.ts";
import { HomeSection } from "../ui/HomeSection.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { SampleTag, TagSpace } from "../ui/SampleTag.tsx";

/** The three newest strikes with two sources (decision D1: a one-source strike is not on Home). */
const loadLatest = async (): Promise<Strike[]> => newest((await listStrikes()).filter(confirmed), 3);

function StrikeCard({ strike }: { strike: Strike }) {
  return (
    <Link
      to={`/record/${strike.id}`}
      className={`${CARD_LINK} gap-2`}
    >
      {strike.sample && <SampleTag corner />}
      <span className="font-mono text-xs text-muted">
        {strike.sample && <TagSpace />}
        {formatDate(strike.date)}
      </span>
      <span className="font-semibold">
        {strike.town}, {strike.region}
      </span>
      <span className="text-sm text-muted">{strike.category.label}</span>
      {/* The toll sits on the card's bottom line, level across a row of cards. */}
      <span className="mt-auto pt-1 text-sm">
        <span className="font-semibold text-loss">{formatCount(strike.killed)} killed</span> ·{" "}
        <span className="font-semibold text-injured">{formatCount(strike.injured)} injured</span>
      </span>
    </Link>
  );
}

/** Home section 4: the three newest strikes, each opening its own page. */
export function LatestStrikes({ load = loadLatest }: { load?: () => Promise<Strike[]> }) {
  const state = useLoad(load);
  return (
    <HomeSection id="latest-record" title="Latest in the Record" more={{ to: "/record", label: "The full Record" }}>
      <Loaded
        state={state}
        loading="Loading the Record…"
        failed="The Record could not be loaded"
        empty="No strikes in the Record yet."
        isEmpty={(strikes) => strikes.length === 0}
      >
        {(strikes) => (
          <ul className="grid gap-4 md:grid-cols-3">
            {strikes.map((strike) => (
              <li key={strike.id}>
                <StrikeCard strike={strike} />
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </HomeSection>
  );
}
