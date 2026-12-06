import { Link } from "react-router";

import { formatCount, formatDate } from "../data/time.ts";
import type { Counter } from "../data/types.ts";
import { CARD_SURFACE } from "../ui/card.ts";
import { SampleTag, TagSpace } from "../ui/SampleTag.tsx";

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
 * One Human Cost counter, the whole card a link to the page that holds its detail. A counter
 * without a figure shows the note in the figure's place and "No source yet" as its footnote;
 * check.ts makes sure a figure always has its source and date.
 */
export function CounterCard({ counter }: { counter: Counter }) {
  const { figure, second, source, asOf } = counter;
  const sourced = figure !== undefined && source !== undefined && asOf !== undefined;
  return (
    <Link to={counter.link} className={CARD}>
      {counter.sample && <SampleTag corner />}
      <span className="text-xs font-semibold tracking-[0.04em] text-muted uppercase">
        {counter.sample && <TagSpace />}
        {counter.label}
      </span>
      {sourced ? (
        <span className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="font-display text-4xl font-bold text-loss">{formatCount(figure)}</span>
          {second && (
            <span className="rounded-full bg-subtle px-2 py-0.5 text-xs font-semibold text-returned">
              {formatCount(second.value)} {second.unit}
            </span>
          )}
        </span>
      ) : (
        <span className="mt-3 text-sm text-muted">{NO_FIGURE}</span>
      )}
      <span className="mt-4 flex flex-col self-end text-xs text-muted">
        {sourced && <span>{source.name}</span>}
        <span>
          {sourced ? formatDate(asOf) : "No source yet"} <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
