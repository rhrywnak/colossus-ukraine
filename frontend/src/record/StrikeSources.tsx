import { confirmed } from "../data/select.ts";
import { formatDate } from "../data/time.ts";
import type { Source, Strike } from "../data/types.ts";

/** Said on a strike's page when it lacks a second outlet, as the Record's tag says on its card. */
export const ONE_SOURCE =
  "This strike has one source so far. It is not counted in the totals until a second, independent source confirms it.";

const LINK = "font-medium text-accent underline underline-offset-4";

/**
 * One source: outlet, date published, the link, and the archived copy where there is one. Each
 * link's name starts with its visible words and adds the outlet, so a screen reader's list of
 * links is not "Read the source" twice.
 * Source links open in the same tab (review D7) and send no referrer.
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

/** A strike's "Sources" section, with the one-source note where it applies. */
export function StrikeSources({ strike }: { strike: Strike }) {
  return (
    <section aria-labelledby="sources" className="mt-10">
      <h2 id="sources" className="font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em]">
        Sources
      </h2>
      {!confirmed(strike) && (
        <p className="mt-4 rounded-lg border border-hairline bg-subtle p-4 text-sm">{ONE_SOURCE}</p>
      )}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {strike.sources.map((source, index) => (
          // A strike may cite one link twice (two dates, two languages), so the key adds the position.
          <SourceItem key={`${String(index)}-${source.url}`} source={source} />
        ))}
      </ul>
    </section>
  );
}
