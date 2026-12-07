import { formatDate } from "../data/time.ts";
import type { Source } from "../data/types.ts";

const LINK = "font-medium text-accent underline underline-offset-4";

/**
 * One source: outlet, date published, the link, and the archived copy where there is one. Each
 * link's name starts with its visible words and adds the outlet, so a screen reader's list of
 * links is not "Read the source" twice.
 * Source links open in the same tab (R3 review D7) and send no referrer.
 */
function SourceItem({ source }: { source: Source }) {
  return (
    <li className="rounded-xl border border-hairline bg-card p-5 shadow-xs">
      <p className="font-semibold">{source.outlet}</p>
      <p className="mt-1 font-mono text-xs text-muted">Published {formatDate(source.published)}</p>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <a href={source.url} rel="noreferrer" aria-label={`Read the source at ${source.outlet}`} className={LINK}>
          Read the source
        </a>
        {source.archiveUrl !== undefined && (
          <a
            href={source.archiveUrl}
            rel="noreferrer"
            aria-label={`Archived copy of the ${source.outlet} source`}
            className={LINK}
          >
            Archived copy
          </a>
        )}
      </p>
    </li>
  );
}

/** A record's sources as a list of cards, the same on a strike's page and a hold's. */
export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ul className="mt-4 grid gap-4 sm:grid-cols-2">
      {sources.map((source, index) => (
        // A record may cite one link twice (two dates, two languages), so the key adds the position.
        <SourceItem key={`${String(index)}-${source.url}`} source={source} />
      ))}
    </ul>
  );
}
