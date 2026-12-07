import { Link } from "react-router";

import { claimAnchor } from "../data/story.ts";
import { formatDate } from "../data/time.ts";
import type { Statement } from "../data/types.ts";
import { MONO_LABEL } from "../ui/card.ts";

const LINK = "font-medium text-accent underline underline-offset-4";

/**
 * One statement on a person's page: the date standing alone, the quote word for word, where it
 * was said, its category as a small tag, and the two links. Each link's name starts with its
 * visible words and adds where and when, so a screen reader's list of links never repeats a name.
 * Source links open in the same tab and send no referrer, as on the strike pages.
 */
export function StatementItem({ statement }: { statement: Statement }) {
  const said = `${statement.where}, ${formatDate(statement.date)}`;
  return (
    <li className="rounded-xl border border-hairline bg-card p-5 shadow-xs">
      <p className="font-mono text-xs text-muted">{formatDate(statement.date)}</p>
      <blockquote className="mt-3 font-serif text-xl leading-snug italic">
        <p>“{statement.quote}”</p>
      </blockquote>
      <p className="mt-3 text-sm text-muted">Said in {statement.where}</p>
      {/* A plain mono label with no box: a label that wraps to two lines stays as wide as its
          text and reads as one tag (R6 carry-over 2; review D6, the alternative, chosen because
          a bordered chip broke into two separate-looking chips at 375 px). */}
      <p className={`mt-3 ${MONO_LABEL}`}>{statement.category.label}</p>
      {statement.claim !== undefined && (
        <p className="mt-3 text-sm">
          <span className="text-muted">Echoes the claim:</span>{" "}
          <Link to={claimAnchor(statement.claim.id)} className={LINK}>
            {statement.claim.claim}
          </Link>
        </p>
      )}
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <a href={statement.url} rel="noreferrer" aria-label={`Read the source, ${said}`} className={LINK}>
          Read the source
        </a>
        <a href={statement.archiveUrl} rel="noreferrer" aria-label={`Archived copy, ${said}`} className={LINK}>
          Archived copy
        </a>
      </p>
    </li>
  );
}
