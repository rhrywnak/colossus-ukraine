import { Link } from "react-router";

import { formatCount, formatDate } from "../data/time.ts";
import type { Counter } from "../data/types.ts";
import { CARD_LINK } from "../ui/card.ts";
import { SampleTag } from "../ui/SampleTag.tsx";

/** Shown in place of a figure when no official one has been published. */
export const NO_FIGURE =
  "No official figure has been published yet. We are looking for a reliable source and will show it here when we have one.";

/**
 * One Human Cost counter, the whole card a link to the page that holds its detail. A counter
 * without a figure shows the note instead; check.ts makes sure a figure always has its source.
 */
export function CounterCard({ counter }: { counter: Counter }) {
  const { figure, second, source, asOf } = counter;
  return (
    <Link
      to={counter.link}
      className={`${CARD_LINK} justify-between`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-xs font-semibold tracking-wider text-muted uppercase">{counter.label}</span>
          {counter.sample && <SampleTag />}
        </div>
        {figure ? (
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-display text-4xl font-bold tracking-tight text-loss">{formatCount(figure.value)}</span>
            <span className="text-sm text-muted">{figure.unit}</span>
            {second && (
              <span className="rounded-full bg-subtle px-2 py-0.5 text-xs font-semibold text-returned">
                {formatCount(second.value)} {second.unit}
              </span>
            )}
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted">{NO_FIGURE}</p>
        )}
      </div>
      <p className="mt-4 text-xs text-muted">
        {source && asOf ? `${source.name} · ${formatDate(asOf)} ` : ""}
        <span aria-hidden="true">→</span>
      </p>
    </Link>
  );
}
