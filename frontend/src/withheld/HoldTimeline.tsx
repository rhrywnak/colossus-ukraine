import { Link } from "react-router";

import { releasedBy } from "../data/select.ts";
import { formatDate } from "../data/time.ts";
import type { Hold, Strike } from "../data/types.ts";
import { heldUntil, strikesDuring, type TimelineStrike } from "../data/withheld.ts";

/** The timeline's one label, word for word as approved: dates side by side, never a cause. */
export const TIMELINE_LABEL = "Strikes recorded in the same period (from The Record)";

/**
 * A strike line's link, quieter than the site's accent links so eight of them do not crowd the
 * card: the town in the text colour with a thin hairline underline, turning to the accent on
 * hover and focus. The focus ring is the site's own (index.css).
 */
const STRIKE_LINK =
  "underline decoration-hairline decoration-1 underline-offset-4 hover:text-accent hover:decoration-accent focus-visible:text-accent focus-visible:decoration-accent";

/** Row 2: a dot per strike at its place along the span (see `HoldTimeline` on why it is hidden). */
function Dots({ during }: { during: TimelineStrike[] }) {
  return (
    <div className="relative mt-2 h-6 border-b border-hairline">
      {during.map(({ strike, at }) => (
        <Link
          key={strike.id}
          to={`/record/${strike.id}`}
          tabIndex={-1}
          aria-hidden="true"
          title={`${strike.town}, ${formatDate(strike.date)}`}
          style={{ left: `${String(at * 100)}%` }}
          className="absolute top-1.5 size-3 -translate-x-1/2 rounded-full bg-text ring-2 ring-card"
        />
      ))}
    </div>
  );
}

/** The same strikes as text links, one per line, or the line saying there are none. */
function StrikeList({ during }: { during: TimelineStrike[] }) {
  if (during.length === 0) return <p className="mt-4 text-muted">No strikes recorded in this period.</p>;
  return (
    // Newspaper columns, so the dates run down the first column, then the second, in time order.
    <ul className="mt-4 gap-x-8 md:columns-2">
      {during.map(({ strike }) => (
        <li key={strike.id} className="mb-1.5 break-inside-avoid">
          <Link to={`/record/${strike.id}`} className={STRIKE_LINK}>
            <span className="font-mono text-xs text-muted">{formatDate(strike.date)}</span> · {strike.town}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * A hold's span and the Record's two-source strikes in it. Row 1 is the span itself, so its bar
 * always fills the row; row 2 has a dot for each strike at its place along the span. Under them,
 * the span's two end dates, then the same strikes as a list of text links.
 *
 * The dots are a picture of the list: each opens the same page on a click (its hit area is the
 * dot itself, so close dots never overlap), but they are hidden from screen readers and left out
 * of the Tab order (`tabIndex={-1}`), so keyboard and screen reader users meet each strike once,
 * in the list, not twice. The dots are placed with `left: n%` from a plain function (`strikesDuring`), so the layout
 * carries no logic of its own.
 */
export function HoldTimeline({ hold, strikes, today }: { hold: Hold; strikes: Strike[]; today: string }) {
  const during = strikesDuring(hold, strikes, today);
  const end = heldUntil(hold, today);
  return (
    <section aria-labelledby="timeline" className="mt-10">
      <h2 id="timeline" className="font-display text-xl leading-[1.25] font-bold tracking-[-0.01em]">
        {TIMELINE_LABEL}
      </h2>
      <div className="mt-3 rounded-xl border border-hairline bg-card p-5 shadow-xs">
        {/* Padding half a dot wide on each side, so a dot at either end stays inside the card. */}
        <div className="px-3">
          <div className="flex h-2 items-center rounded-full bg-loss/25">
            <span className="h-3 w-1 rounded-full bg-loss" />
            <span className="ml-auto h-3 w-1 rounded-full bg-loss" />
          </div>
          <Dots during={during} />
          {/* The span's two ends, under the bar's ends; on a phone they take the bar's side padding
              back, so each date keeps to one line. */}
          <p className="-mx-3 mt-2 flex justify-between gap-4 font-mono text-xs text-muted sm:mx-0">
            <span>{formatDate(hold.heldSince)}</span>
            <span className="text-right">
              {formatDate(end)}
              {releasedBy(hold, today) === undefined && " (today)"}
            </span>
          </p>
        </div>
        <StrikeList during={during} />
      </div>
    </section>
  );
}
