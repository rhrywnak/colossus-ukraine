import { useCallback } from "react";
import { Link, useLocation, useParams } from "react-router";

import { backTo } from "../data/back.ts";
import { getVoice, listStatements } from "../data/data.ts";
import { useLoad } from "../data/useLoad.ts";
import { people, type Person } from "../data/voices.ts";
import { NotFound } from "../pages/NotFound.tsx";
import { PageHeading } from "../pages/PageHeading.tsx";
import { MONO_LABEL } from "../ui/card.ts";
import { Initials } from "../ui/Initials.tsx";
import { NoMotivesNote } from "../ui/NoMotivesNote.tsx";
import { StatementItem } from "./StatementItem.tsx";

const H2 = "font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em]";

/** One person and their statements, newest first, or `null` when the slug names no one. */
export async function loadPerson(slug: string): Promise<Person | null> {
  const [voice, statements] = await Promise.all([getVoice(slug), listStatements()]);
  if (voice === null) return null;
  return people([voice], statements).at(0) ?? { voice, statements: [] };
}

/** One labelled fact under the heading: "Role: Legislator". */
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className={MONO_LABEL}>{label}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}

/** The right-of-reply box: the person's reply, in their words, or the line saying there is none. */
function Reply({ reply }: { reply: string }) {
  return (
    <section aria-labelledby="reply" className="mt-8 mb-6 rounded-xl border border-hairline bg-subtle p-5">
      <h2 id="reply" className="font-display text-lg font-bold tracking-[-0.01em]">
        Right of reply
      </h2>
      {reply === "" ? (
        <p className="mt-2 text-muted">No reply received.</p>
      ) : (
        <blockquote className="mt-2 font-serif text-lg leading-snug italic">
          <p>“{reply}”</p>
        </blockquote>
      )}
    </section>
  );
}

/** A found person: who they are, their reply, the note, and every statement newest first. */
function PersonView({ person: { voice, statements } }: { person: Person }) {
  return (
    <article className="max-w-3xl">
      {/* The heading has no space of its own here, so the circle and the heading centre on each
          other and the row's margin keeps the facts clear of both. */}
      <div className="mb-6 flex items-center gap-4">
        <Initials name={voice.name} size="page" />
        <PageHeading title={voice.name} spaced={false} />
      </div>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <Fact label="Role" value={voice.role.label} />
        <Fact label="Country" value={voice.country} />
        <Fact label="Organisation" value={voice.organisation} />
      </dl>
      <p className="mt-6">{voice.description}</p>
      <Reply reply={voice.reply} />
      <NoMotivesNote />
      <section aria-labelledby="statements">
        <h2 id="statements" className={H2}>
          Statements
        </h2>
        {statements.length === 0 ? (
          <p className="mt-4 text-muted">No statements recorded yet.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-4">
            {statements.map((statement) => (
              <StatementItem key={statement.id} statement={statement} />
            ))}
          </ul>
        )}
      </section>
      <p className="mt-10 text-muted">
        See an error?{" "}
        <Link to="/about#report" className="font-medium text-accent underline underline-offset-4">
          Report it
        </Link>
      </p>
    </article>
  );
}

/**
 * A person's page (`/voices/:slug`), straight from its URL. A slug the data does not have shows
 * the not-found page, inside the frame. "Back to Public Voices" returns to the list the reader
 * came from, with its filters, or to the whole list when they came from elsewhere.
 */
export function PersonPage({ load = loadPerson }: { load?: (slug: string) => Promise<Person | null> }) {
  const { slug = "" } = useParams();
  // The router types its history state as `any`; it is read as `unknown` and checked in backTo.
  const routerState: unknown = useLocation().state;
  const loadThis = useCallback(() => load(slug), [load, slug]);
  const state = useLoad(loadThis);

  if (state.kind === "ready" && state.value === null) return <NotFound />;
  return (
    <>
      <p className="mb-6">
        <Link to={backTo("/voices", routerState)} className="font-medium text-accent underline underline-offset-4">
          <span aria-hidden="true">←</span> Back to Public Voices
        </Link>
      </p>
      {state.kind === "loading" && <p className="text-muted">Loading the person's statements…</p>}
      {state.kind === "failed" && (
        <p role="alert" className="text-loss">
          The person's statements could not be loaded: {state.reason}.
        </p>
      )}
      {state.kind === "ready" && state.value !== null && <PersonView person={state.value} />}
    </>
  );
}
