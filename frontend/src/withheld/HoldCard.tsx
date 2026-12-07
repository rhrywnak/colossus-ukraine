import { Link } from "react-router";

import { formatDate } from "../data/time.ts";
import type { Hold } from "../data/types.ts";
import { releasedBy } from "../data/select.ts";
import { heldDays, heldFor } from "../data/withheld.ts";
import { CARD_SURFACE } from "../ui/card.ts";

/**
 * One hold on the Withheld page, as a single link to its page. From `sm` up the card has two
 * columns: the facts, then a fixed 12rem column for the day count, so every count starts at the
 * same x (Home's rule). On a phone the count takes its own line under the facts.
 *
 * A released hold shows the same facts in the muted colour (not faded with opacity, which would
 * lower the contrast below AA), and its fixed total in a sentence in place of the red count.
 */
export function HoldCard({ hold, today }: { hold: Hold; today: string }) {
  const days = heldDays(hold, today);
  const releasedOn = releasedBy(hold, today);
  const isReleased = releasedOn !== undefined;
  return (
    <Link
      to={`/withheld/${hold.id}`}
      className={`${CARD_SURFACE} grid items-start gap-x-6 gap-y-3 sm:grid-cols-[minmax(0,1fr)_12rem] ${isReleased ? "text-muted" : ""}`}
    >
      <div>
        <p className="font-semibold">{hold.what}</p>
        {hold.amount !== undefined && <p className="mt-1 font-serif text-xl font-bold">{hold.amount}</p>}
        <div className={`mt-2 space-y-0.5 text-sm ${isReleased ? "" : "text-muted"}`}>
          <p>
            Approved by {hold.approvedBy}, {formatDate(hold.approvedOn)}
          </p>
          <p>Paid for by {hold.paidBy}</p>
          <p>Held by {hold.heldBy}</p>
          <p>
            Since <span className="font-mono text-xs">{formatDate(hold.heldSince)}</span>
          </p>
        </div>
      </div>
      {releasedOn === undefined ? (
        <p className="font-serif text-2xl font-bold text-loss">{heldFor(days)}</p>
      ) : (
        <p className="text-sm">
          {heldFor(days)}, released on {formatDate(releasedOn)}
        </p>
      )}
    </Link>
  );
}
