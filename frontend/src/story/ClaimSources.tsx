import type { ReactNode } from "react";

import type { Source } from "../data/types.ts";
import { MONO_LABEL } from "../ui/card.ts";

const LINK = "font-medium whitespace-nowrap text-accent underline underline-offset-4";

/** The pair's last link keeps the separator on its own line, so a dot never starts a line alone. */
function Separated({ last, children }: { last: boolean; children: ReactNode }) {
  if (last) return children;
  return (
    <span className="whitespace-nowrap">
      {children}
      <span aria-hidden="true" className="ml-3 text-muted">
        ·
      </span>
    </span>
  );
}

/** One outlet's link and, where there is one, its archived copy. */
function Pair({ source, of, last }: { source: Source; of: string; last: boolean }) {
  const outlet = (
    <a href={source.url} rel="noreferrer" aria-label={`${source.outlet}, source of ${of}`} className={LINK}>
      {source.outlet}
    </a>
  );
  if (source.archiveUrl === undefined) return <Separated last={last}>{outlet}</Separated>;
  return (
    <>
      {outlet}
      <Separated last={last}>
        <a
          href={source.archiveUrl}
          rel="noreferrer"
          aria-label={`Archived copy of the ${source.outlet} source of ${of}`}
          className={LINK}
        >
          Archived copy
        </a>
      </Separated>
    </>
  );
}

/**
 * A claim's sources, or the record's, as one short line: the label "Sources", then each outlet as
 * a link, with its archived copy where there is one (R6 review D8). `of` says whose sources they
 * are ("claim c-07 of 4 March 2014"), so each link's name, which starts with its visible words, is
 * unique on the page. Source links open in the same tab and send no referrer, as everywhere.
 *
 * Each outlet and its archived copy are one pair: a small gap inside the pair, a "·" after every
 * pair but the last, and a wider gap between pairs, so "Example News Archived copy · Sample Wire
 * Archived copy" shows which copy is whose (R7 carry-over 1). The dot ends its pair, so a wrapped
 * line ends with it rather than starting with it; screen readers skip it, as the list already
 * separates the pairs.
 */
export function ClaimSources({ id, sources, of }: { id: string; sources: Source[]; of: string }) {
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
      <span id={id} className={MONO_LABEL}>
        Sources
      </span>
      <ul aria-labelledby={id} className="flex flex-wrap gap-x-3 gap-y-1">
        {sources.map((source, index) => (
          // A record may cite one link twice, so the key adds the position.
          <li key={`${String(index)}-${source.url}`} className="flex flex-wrap items-baseline gap-x-2">
            <Pair source={source} of={of} last={index === sources.length - 1} />
          </li>
        ))}
      </ul>
    </div>
  );
}
