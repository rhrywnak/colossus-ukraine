import type { Source } from "../data/types.ts";
import { MONO_LABEL } from "../ui/card.ts";

const LINK = "font-medium text-accent underline underline-offset-4";

/**
 * A claim's sources, or the record's, as one short line: the label "Sources", then each outlet as
 * a link, with its archived copy where there is one (R6 review D8). `of` says whose sources they
 * are ("the claim of 4 March 2014"), so each link's name, which starts with its visible words, is
 * unique on the page. Source links open in the same tab and send no referrer, as everywhere.
 */
export function ClaimSources({ id, sources, of }: { id: string; sources: Source[]; of: string }) {
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
      <span id={id} className={MONO_LABEL}>
        Sources
      </span>
      <ul aria-labelledby={id} className="flex flex-wrap gap-x-4 gap-y-1">
        {sources.map((source, index) => (
          // A record may cite one link twice, so the key adds the position.
          <li key={`${String(index)}-${source.url}`} className="flex flex-wrap gap-x-4 gap-y-1">
            <a href={source.url} rel="noreferrer" aria-label={`${source.outlet}, source of ${of}`} className={LINK}>
              {source.outlet}
            </a>
            {source.archiveUrl !== undefined && (
              <a
                href={source.archiveUrl}
                rel="noreferrer"
                aria-label={`Archived copy of the ${source.outlet} source of ${of}`}
                className={LINK}
              >
                Archived copy
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
