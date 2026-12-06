import { Link } from "react-router";

import { formatCount, formatDate } from "../data/time.ts";
import type { Counter } from "../data/types.ts";
import { CARD_SURFACE, MONO_LABEL } from "../ui/card.ts";

/** Shown in place of a figure when no official one has been published. */
export const NO_FIGURE =
  "No official figure has been published yet. We are looking for a reliable source and will show it here when we have one.";

/**
 * The card's three rows, shared with every card in its row of the grid (CSS subgrid): the label,
 * the figure (or the note), and the footnote. So in each row of cards the labels start level,
 * the figures sit on one line and the footnotes end on one line, however the labels wrap.
 * The card spans the three rows of its `<li>`, which spans three rows of the list (HumanCost).
 */
const CARD = `${CARD_SURFACE} row-span-3 grid grid-rows-subgrid gap-y-0`;

/**
 * One Human Cost counter in the v6 demo's style: mono label, serif figure in loss red, a tinted
 * mono pill for the second figure, a mono footnote. The whole card links to the page that holds
 * its detail. A counter without a figure shows the note instead; check.ts makes sure a figure
 * always has its source and date.
 */
export function CounterCard({ counter }: { counter: Counter }) {
  const { figure, second, source, asOf } = counter;
  // check.ts lets a counter have both or neither.
  const sourced = source !== undefined && asOf !== undefined;
  return (
    <Link to={counter.link} className={CARD}>
      <span className={MONO_LABEL}>{counter.label}</span>
      {figure === undefined ? (
        <span className="mt-2.5 text-[13px] leading-snug text-muted">{NO_FIGURE}</span>
      ) : (
        <span className="mt-2.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="font-serif text-3xl font-bold text-loss">{formatCount(figure)}</span>
          {second && (
            <span className="rounded bg-returned-bg px-2 py-0.5 font-mono text-sm font-bold text-returned">
              {formatCount(second.value)} {second.unit}
            </span>
          )}
        </span>
      )}
      {/* The source on one line and the date on the next, so no separator is left dangling where
          a line wraps; the date never breaks, nor falls apart from its arrow. */}
      <span className="mt-3 flex flex-col self-end font-mono text-[11px] text-muted">
        {sourced && <span>{source.name}</span>}
        <span className="whitespace-nowrap">
          {sourced ? formatDate(asOf) : "No source yet"} <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
