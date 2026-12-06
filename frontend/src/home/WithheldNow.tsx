import { listHolds, listStrikes } from "../data/data.ts";
import { useToday } from "../data/clock.tsx";
import { ongoing, samePeriod } from "../data/select.ts";
import { daysBetween, formatCount, formatDate } from "../data/time.ts";
import type { Hold, Strike } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { HomeSection } from "../ui/HomeSection.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { SampleTag } from "../ui/SampleTag.tsx";

type Withheld = [Hold[], Strike[]];

const loadWithheld = (): Promise<Withheld> => Promise.all([listHolds(), listStrikes()]);

/**
 * "Held for 214 days"; "Held for 1 day"; "Held since today" on the day it began. Holds dated
 * after today never get here (`ongoing` leaves them out).
 */
export function heldFor(days: number): string {
  if (days === 0) return "Held since today";
  return days === 1 ? "Held for 1 day" : `Held for ${formatCount(days)} days`;
}

function HoldRow({ hold, today }: { hold: Hold; today: string }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border border-hairline bg-card p-4">
      <div>
        <p className="flex items-center gap-2 font-semibold">
          {hold.what} {hold.sample && <SampleTag />}
        </p>
        <p className="mt-1 text-sm text-muted">
          Held by {hold.heldBy} since {formatDate(hold.heldSince)}
        </p>
      </div>
      <p className="font-display text-xl font-bold text-loss">{heldFor(daysBetween(hold.heldSince, today))}</p>
    </li>
  );
}

/** The figure beside the holds: dates and a count only, never a cause. */
function SamePeriod({ period }: { period: { since: string; killed: number; sample: boolean } }) {
  return (
    <div className="rounded-xl border border-hairline bg-subtle p-5">
      {period.sample && <SampleTag />}
      <p className="mt-2 font-display text-4xl font-bold tracking-tight text-loss">{formatCount(period.killed)}</p>
      <p className="mt-2 font-semibold">Civilians killed in the same period (from The Record)</p>
      <p className="mt-1 text-sm text-muted">Since {formatDate(period.since)}, when the longest current hold began.</p>
    </div>
  );
}

/** Home section 3: each ongoing hold with its day count, beside the same-period figure. */
export function WithheldNow({ load = loadWithheld }: { load?: () => Promise<Withheld> }) {
  const state = useLoad(load);
  const today = useToday();
  return (
    <HomeSection id="withheld-now" title="Withheld now" more={{ to: "/withheld", label: "All withheld support" }}>
      <Loaded
        state={state}
        loading="Loading withheld support…"
        failed="Withheld support could not be loaded"
        empty="No support is being held back now."
        isEmpty={([holds]) => ongoing(holds, today).length === 0}
      >
        {([holds, strikes]) => {
          const period = samePeriod(holds, strikes, today);
          return (
            <div className="grid gap-4 lg:grid-cols-3">
              <ul className="grid gap-3 lg:col-span-2">
                {ongoing(holds, today).map((hold) => (
                  <HoldRow key={hold.id} hold={hold} today={today} />
                ))}
              </ul>
              {period && <SamePeriod period={period} />}
            </div>
          );
        }}
      </Loaded>
    </HomeSection>
  );
}
