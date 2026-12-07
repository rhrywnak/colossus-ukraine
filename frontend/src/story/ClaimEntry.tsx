import { Link } from "react-router";

import { claimAnchor, type StoryEntry } from "../data/story.ts";
import { formatDate } from "../data/time.ts";
import { MONO_LABEL } from "../ui/card.ts";
import { ClaimSources } from "./ClaimSources.tsx";

const LINK = "font-medium text-accent underline underline-offset-4";

/** The voices whose statements echo the claim, each a link to their page; nothing when there are none. */
function RepeatedBy({ id, entry }: { id: string; entry: StoryEntry }) {
  if (entry.repeatedBy.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
      <span id={id} className={MONO_LABEL}>
        Repeated by
      </span>
      <ul aria-labelledby={id} className="flex flex-wrap gap-x-4 gap-y-1">
        {entry.repeatedBy.map((voice) => (
          <li key={voice.slug}>
            <Link to={`/voices/${voice.slug}`} className={LINK}>
              {voice.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * One claim on the timeline: a dot on the rail, the date it was first made standing alone with
 * the claim's own link beside it, then a card with who made it, the claim, their words, the
 * sources, what the record shows (with its own sources) and who repeated it.
 *
 * The `<li>` carries the claim's id, so `/story#c-07` names it, and `tabIndex={-1}`, so the page
 * can move focus to it on arrival (review D5). It is not a tab stop and shows no ring of its own.
 */
export function ClaimEntry({ entry }: { entry: StoryEntry }) {
  const { claim } = entry;
  const date = formatDate(claim.date);
  // The id makes each link's name unique, even for two claims made on one day (R6 review).
  const of = `claim ${claim.id} of ${date}`;
  return (
    <li id={claim.id} tabIndex={-1} className="relative pb-10 pl-6 outline-none last:pb-0">
      {/* The dot sits on the rail (the list's left border), centred on its 1 px line. */}
      <span aria-hidden="true" className="absolute top-1 -left-[5px] size-[9px] rounded-full bg-accent ring-4 ring-page" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs font-bold text-accent">{date}</p>
        <Link to={claimAnchor(claim.id)} aria-label={`Link to this claim: ${claim.claim}`} className={`text-sm ${LINK}`}>
          Link to this claim
        </Link>
      </div>
      <article className="mt-3 rounded-xl border border-hairline bg-card p-5 shadow-xs">
        <p className="text-sm text-muted">{claim.by}</p>
        <h2 className="mt-1 text-lg leading-snug font-semibold">{claim.claim}</h2>
        {claim.quote !== undefined && (
          <blockquote className="mt-3 font-serif text-xl leading-snug italic">
            <p>“{claim.quote}”</p>
          </blockquote>
        )}
        <ClaimSources id={`${claim.id}-sources`} sources={claim.sources} of={of} />
        {/* A plain panel under its heading, not a landmark: ten regions with one name would be noise. */}
        <div className="mt-5 rounded-lg border border-hairline bg-subtle p-4">
          <h3 className="font-display text-base font-bold tracking-[-0.01em]">
            What the record shows
          </h3>
          <p className="mt-2 text-muted">{claim.recordShows}</p>
          <ClaimSources
            id={`${claim.id}-record-sources`}
            sources={claim.recordSources}
            of={`what the record shows on ${of}`}
          />
        </div>
        <RepeatedBy id={`${claim.id}-repeated`} entry={entry} />
      </article>
    </li>
  );
}
