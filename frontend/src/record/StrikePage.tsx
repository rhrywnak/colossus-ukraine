import { useCallback } from "react";
import { Link, useLocation, useParams } from "react-router";

import { getStrike } from "../data/data.ts";
import { backToRecord } from "../data/record.ts";
import { confirmed } from "../data/select.ts";
import { formatCount, formatDate } from "../data/time.ts";
import type { Strike } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { NotFound } from "../pages/NotFound.tsx";
import { PageHeading } from "../pages/PageHeading.tsx";
import { MONO_LABEL } from "../ui/card.ts";
import { NeedsSecondSource } from "../ui/NeedsSecondSource.tsx";
import { StrikeSources } from "./StrikeSources.tsx";

/** One labelled fact under the heading: "What was hit: Power". */
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className={MONO_LABEL}>{label}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}

/** One of the three figures, in Newsreader bold, with its label saying what it counts. */
function Figure({ label, value, colour }: { label: string; value: number; colour: string }) {
  return (
    <div className="rounded-xl border border-hairline bg-card p-5 shadow-xs">
      <dt className={MONO_LABEL}>{label}</dt>
      <dd className={`mt-2 font-serif text-3xl font-bold ${colour}`}>{formatCount(value)}</dd>
    </div>
  );
}

/** A found strike: its place and date, what was hit, the numbers, the summary and the sources. */
function StrikeView({ strike }: { strike: Strike }) {
  return (
    <article className="max-w-3xl">
      <p className="mb-3 font-mono text-xs text-muted">{strike.id}</p>
      <PageHeading title={`${strike.town}, ${formatDate(strike.date)}`} />
      {!confirmed(strike) && (
        <p className="-mt-4 mb-6">
          <NeedsSecondSource />
        </p>
      )}
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <Fact label="What was hit" value={strike.category.label} />
        <Fact label="Region" value={strike.region} />
        {strike.weapon !== undefined && <Fact label="Weapon" value={strike.weapon} />}
      </dl>
      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        <Figure label="Killed" value={strike.killed} colour="text-loss" />
        <Figure label="Injured" value={strike.injured} colour="text-injured" />
        <Figure label="Children among them" value={strike.children} colour="text-text" />
      </dl>
      <section aria-labelledby="summary" className="mt-10">
        <h2 id="summary" className="font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em]">
          Summary
        </h2>
        <p className="mt-3">{strike.summary}</p>
      </section>
      <StrikeSources strike={strike} />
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
 * A strike's page (`/record/:id`), straight from its URL. An id the data does not have shows the
 * not-found page, inside the frame. "Back to the Record" returns to the list the reader came
 * from, with its filter, or to the whole Record when they came from elsewhere.
 */
export function StrikePage({ load = getStrike }: { load?: (id: string) => Promise<Strike | null> }) {
  const { id = "" } = useParams();
  // The router types its history state as `any`; it is read as `unknown` and checked in backToRecord.
  const routerState: unknown = useLocation().state;
  const loadThis = useCallback(() => load(id), [load, id]);
  const state = useLoad(loadThis);

  if (state.kind === "ready" && state.value === null) return <NotFound />;
  return (
    <>
      <p className="mb-6">
        <Link to={backToRecord(routerState)} className="font-medium text-accent underline underline-offset-4">
          <span aria-hidden="true">←</span> Back to the Record
        </Link>
      </p>
      {state.kind === "loading" && <p className="text-muted">Loading the strike…</p>}
      {state.kind === "failed" && (
        <p role="alert" className="text-loss">
          The strike could not be loaded: {state.reason}.
        </p>
      )}
      {state.kind === "ready" && state.value !== null && <StrikeView strike={state.value} />}
    </>
  );
}
