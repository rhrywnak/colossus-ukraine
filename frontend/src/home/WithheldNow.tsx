import { useToday } from "../data/clock.tsx";
import { listHolds, listStrikes } from "../data/data.ts";
import { ongoing, samePeriod } from "../data/select.ts";
import { daysBetween, formatCount, formatDate } from "../data/time.ts";
import type { Hold, Strike } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { HomeSection } from "../ui/HomeSection.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { SampleTag, TagSpace } from "../ui/SampleTag.tsx";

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

/**
 * One hold. From `sm` up the row has two columns: what is held and who holds it, then a
 * fixed-width column whose counts all start at the same x and sit on the row's last line (below
 * the SAMPLE tag). On a phone the count takes its own line under the text.
 */
function HoldRow({ hold, today }: { hold: Hold; today: string }) {
  return (
    <li className="relative grid gap-x-6 gap-y-2 rounded-xl border border-hairline bg-card p-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
      {hold.sample && <SampleTag corner />}
      <div>
        <p className="font-semibold">
          {hold.sample && <TagSpace />}
          {hold.what}
        </p>
        <p className="mt-1 text-sm text-muted">
          Held by {hold.heldBy} since {formatDate(hold.heldSince)}
        </p>
      </div>
      <p className="font-display text-xl font-bold text-loss sm:self-end">{heldFor(daysBetween(hold.heldSince, today))}</p>
    </li>
  );
}

/**
 * The figure beside the holds: dates and a count only, never a cause. Sized to its content
 * (the grid around it aligns its items to the top, so it does not stretch to the list).
 */
function SamePeriod({ period }: { period: { since: string; killed: number; sample: boolean } }) {
  return (
    <div className="relative rounded-xl border border-hairline bg-subtle p-5">
      {period.sample && <SampleTag corner />}
      <p className="font-display text-4xl font-bold text-loss">
        {period.sample && <TagSpace />}
        {formatCount(period.killed)}
      </p>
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
            <div className="grid items-start gap-4 lg:grid-cols-3">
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
