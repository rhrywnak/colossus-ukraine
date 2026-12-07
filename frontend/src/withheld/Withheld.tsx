import { useEffect } from "react";

import { useToday } from "../data/clock.tsx";
import { listHolds } from "../data/data.ts";
import { ongoing } from "../data/select.ts";
import type { Hold } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { released, warnNotBegun, withheldCount } from "../data/withheld.ts";
import { PageHeading } from "../pages/PageHeading.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { HoldCard } from "./HoldCard.tsx";

/** The holds on the page: ongoing (longest-held first), then released (latest release first). */
function HoldLists({ holds, today }: { holds: Hold[]; today: string }) {
  const held = ongoing(holds, today);
  const done = released(holds, today);
  useEffect(() => {
    warnNotBegun(holds, today);
  }, [holds, today]);

  return (
    <>
      <p role="status" className="mb-4 font-mono text-xs text-muted">
        {withheldCount(held.length, done.length)}
      </p>
      {held.length === 0 ? (
        <p className="text-muted">No support is being held back now.</p>
      ) : (
        <ul className="grid gap-4">
          {held.map((hold) => (
            <li key={hold.id}>
              <HoldCard hold={hold} today={today} />
            </li>
          ))}
        </ul>
      )}
      {done.length > 0 && (
        <section aria-labelledby="released" className="mt-10">
          <h2 id="released" className="mb-4 font-display text-xl font-bold tracking-[-0.01em]">
            Released
          </h2>
          <ul className="grid gap-4">
            {done.map((hold) => (
              <li key={hold.id}>
                <HoldCard hold={hold} today={today} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Withheld (`/withheld`): every hold, ongoing first with its day count, then the released ones. */
export function Withheld({ load = listHolds }: { load?: () => Promise<Hold[]> }) {
  const state = useLoad(load);
  const today = useToday();
  return (
    <>
      <PageHeading
        title="Withheld"
        line="Military and humanitarian support for Ukraine that was approved or paid for, and then held back."
      />
      <Loaded
        state={state}
        loading="Loading withheld support…"
        failed="Withheld support could not be loaded"
        empty="No withheld support recorded yet."
        isEmpty={(holds) => holds.length === 0}
      >
        {(holds) => <HoldLists holds={holds} today={today} />}
      </Loaded>
    </>
  );
}
