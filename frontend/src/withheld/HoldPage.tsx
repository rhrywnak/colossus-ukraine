import { useCallback, useEffect } from "react";
import { Link, useParams } from "react-router";

import { useToday } from "../data/clock.tsx";
import { getHold, listStrikes } from "../data/data.ts";
import { releasedBy } from "../data/select.ts";
import { formatDate } from "../data/time.ts";
import type { Hold, Strike } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { hasBegun, heldDays, heldFor, warnNotBegun } from "../data/withheld.ts";
import { NotFound } from "../pages/NotFound.tsx";
import { PageHeading } from "../pages/PageHeading.tsx";
import { MONO_LABEL } from "../ui/card.ts";
import { SourceList } from "../ui/Sources.tsx";
import { HoldTimeline } from "./HoldTimeline.tsx";

/** What a hold's page needs: the hold (or `null` when there is none) and the Record's strikes. */
export interface HoldData {
  hold: Hold | null;
  strikes: Strike[];
}

const loadHold = async (id: string): Promise<HoldData> => {
  const [hold, strikes] = await Promise.all([getHold(id), listStrikes()]);
  return { hold, strikes };
};

const H2 = "font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em]";
const LINK = "font-medium text-accent underline underline-offset-4";

/**
 * One labelled fact: "Held by: Example Executive Office". Values, dates included, are Inter;
 * `amount` sets the value in Newsreader bold, as amounts are on the Withheld cards.
 */
function Fact({ label, value, amount = false }: { label: string; value: string; amount?: boolean }) {
  return (
    <div>
      <dt className={MONO_LABEL}>{label}</dt>
      <dd className={`mt-1 ${amount ? "font-serif text-xl font-bold" : ""}`}>{value}</dd>
    </div>
  );
}

/** Who approved, paid for and holds it, and since when: every field of the hold. */
function HoldFacts({ hold, today }: { hold: Hold; today: string }) {
  const releasedOn = releasedBy(hold, today);
  return (
    <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
      {hold.amount !== undefined && <Fact label="Amount" value={hold.amount} amount />}
      <Fact label="Approved by" value={`${hold.approvedBy}, ${formatDate(hold.approvedOn)}`} />
      <Fact label="Paid for by" value={hold.paidBy} />
      <Fact label="Held by" value={hold.heldBy} />
      <Fact label="Held since" value={formatDate(hold.heldSince)} />
      {releasedOn !== undefined && <Fact label="Released on" value={formatDate(releasedOn)} />}
    </dl>
  );
}

/** A found hold: what is held, its day count, who approved, paid and holds it, and its record. */
function HoldView({ hold, strikes, today }: { hold: Hold; strikes: Strike[]; today: string }) {
  return (
    <article className="max-w-3xl">
      <p className="mb-3 font-mono text-xs text-muted">{hold.id}</p>
      <PageHeading title={hold.what} />
      <p className="-mt-4 mb-8 font-serif text-3xl font-bold text-loss">{heldFor(heldDays(hold, today))}</p>
      <HoldFacts hold={hold} today={today} />
      <section aria-labelledby="summary" className="mt-10">
        <h2 id="summary" className={H2}>
          Summary
        </h2>
        <p className="mt-3">{hold.summary}</p>
      </section>
      <HoldTimeline hold={hold} strikes={strikes} today={today} />
      <section aria-labelledby="sources" className="mt-10">
        <h2 id="sources" className={H2}>
          Sources
        </h2>
        <SourceList sources={hold.sources} />
      </section>
      <p className="mt-10 text-muted">
        See an error?{" "}
        <Link to="/about#report" className={LINK}>
          Report it
        </Link>
      </p>
    </article>
  );
}

/**
 * A hold's page (`/withheld/:id`), straight from its URL. An id the data does not have, or a
 * hold dated after today (a data mistake, logged), shows the not-found page without the banner.
 */
export function HoldPage({ load = loadHold }: { load?: (id: string) => Promise<HoldData> }) {
  const { id = "" } = useParams();
  const today = useToday();
  const loadThis = useCallback(() => load(id), [load, id]);
  const state = useLoad(loadThis);
  const hold = state.kind === "ready" ? state.value.hold : null;
  useEffect(() => {
    if (hold !== null) warnNotBegun([hold], today);
  }, [hold, today]);

  if (state.kind === "ready" && (hold === null || !hasBegun(hold, today))) return <NotFound />;
  return (
    <>
      <p className="mb-6">
        <Link to="/withheld" className={LINK}>
          <span aria-hidden="true">←</span> Back to Withheld
        </Link>
      </p>
      {state.kind === "loading" && <p className="text-muted">Loading the hold…</p>}
      {state.kind === "failed" && (
        <p role="alert" className="text-loss">
          The hold could not be loaded: {state.reason}.
        </p>
      )}
      {state.kind === "ready" && hold !== null && <HoldView hold={hold} strikes={state.value.strikes} today={today} />}
    </>
  );
}
