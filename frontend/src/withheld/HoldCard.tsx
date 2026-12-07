import { Link } from "react-router";

import { releasedBy } from "../data/select.ts";
import { formatDate } from "../data/time.ts";
import type { Hold } from "../data/types.ts";
import { heldDays, heldFor } from "../data/withheld.ts";
import { CARD_SURFACE } from "../ui/card.ts";

/**
 * The card's three rows, shared with every card in its row of the grid (CSS subgrid, as Home's
 * counters): what is held and its amount, the facts, and the day count. So in each row of cards
 * the counts sit on one line, however the names above them wrap. The card spans the three rows
 * of its `<li>`, which spans three rows of the list (`HoldList`).
 */
const CARD = `${CARD_SURFACE} row-span-3 grid grid-rows-subgrid gap-y-0`;

/**
 * One hold on the Withheld page, as a single link to its page: what is held, the amount, who
 * approved, paid for and holds it, since when, and last the day count, left-aligned under the
 * facts. Dates inside these sentences are in Inter, like the words around them.
 *
 * A released hold shows the same facts in the muted colour (not faded with opacity, which would
 * lower the contrast below AA), and its fixed total in a sentence in place of the red count.
 */
export function HoldCard({ hold, today }: { hold: Hold; today: string }) {
  const days = heldDays(hold, today);
  const releasedOn = releasedBy(hold, today);
  const isReleased = releasedOn !== undefined;
  return (
    <Link to={`/withheld/${hold.id}`} className={`${CARD} ${isReleased ? "text-muted" : ""}`}>
      <div>
        <p className="font-semibold">{hold.what}</p>
        {hold.amount !== undefined && <p className="mt-1 font-serif text-xl font-bold">{hold.amount}</p>}
      </div>
      <div className={`mt-2 space-y-0.5 text-sm ${isReleased ? "" : "text-muted"}`}>
        <p>
          Approved by {hold.approvedBy}, {formatDate(hold.approvedOn)}
        </p>
        <p>Paid for by {hold.paidBy}</p>
        <p>Held by {hold.heldBy}</p>
        <p>Since {formatDate(hold.heldSince)}</p>
      </div>
      {releasedOn === undefined ? (
        <p className="mt-4 font-serif text-2xl font-bold text-loss">{heldFor(days)}</p>
      ) : (
        <p className="mt-4 text-sm">
          {heldFor(days)}, released on {formatDate(releasedOn)}
        </p>
      )}
    </Link>
  );
}

/**
 * A list of hold cards: one column, two from 1024 px. Each item spans three rows shared with its
 * neighbour (subgrid). The list has no row gap, since a gap would also open inside each card;
 * the space between rows of cards is each item's bottom margin, and the list's negative margin
 * takes back the last row's (as Home's Human Cost).
 */
export function HoldList({ holds, today }: { holds: Hold[]; today: string }) {
  return (
    <ul className="-mb-4 grid gap-x-4 lg:grid-cols-2">
      {holds.map((hold) => (
        <li key={hold.id} className="row-span-3 mb-4 grid grid-rows-subgrid gap-y-0">
          <HoldCard hold={hold} today={today} />
        </li>
      ))}
    </ul>
  );
}
