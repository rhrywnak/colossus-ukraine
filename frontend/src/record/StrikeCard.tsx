import { Link } from "react-router";

import { confirmed } from "../data/select.ts";
import { formatDate } from "../data/time.ts";
import type { Strike } from "../data/types.ts";
import { CARD_LINK, MONO_LABEL } from "../ui/card.ts";
import { NeedsSecondSource } from "../ui/NeedsSecondSource.tsx";
import { StrikeToll } from "../ui/StrikeToll.tsx";

/** "2 sources", "1 source". */
function sourceCount(count: number): string {
  return `${String(count)} ${count === 1 ? "source" : "sources"}`;
}

/**
 * One strike in the Record: date, place, what was hit, the toll with the children among it, the
 * number of sources, and the tag when it lacks a second outlet. The whole card opens the strike's
 * page; `search` (the Record's current filter) travels in the router's state, so the page's
 * "Back to the Record" can return to the same list.
 */
export function StrikeCard({ strike, search }: { strike: Strike; search: string }) {
  return (
    <Link to={`/record/${strike.id}`} state={{ search }} className={`${CARD_LINK} gap-2`}>
      <span className="font-mono text-xs text-muted">{formatDate(strike.date)}</span>
      <span className="font-semibold">
        {strike.town}, {strike.region}
      </span>
      <span className={MONO_LABEL}>{strike.category.label}</span>
      {/* The toll and the sources sit on the card's bottom edge, level across a row of cards. */}
      <StrikeToll strike={strike} withChildren className="mt-auto pt-1" />
      {/* As tall as the tag on every card, so the tolls in a row of cards sit on one line. */}
      <span className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="font-mono text-xs text-muted">{sourceCount(strike.sources.length)}</span>
        {!confirmed(strike) && <NeedsSecondSource />}
      </span>
    </Link>
  );
}
