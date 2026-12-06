import { listCounters } from "../data/data.ts";
import type { Counter } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { HomeSection } from "../ui/HomeSection.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { CounterCard } from "./CounterCard.tsx";

const loadCounters = () => listCounters();

/** Home section 2: the eight counters, in the order the data gives them. */
export function HumanCost({ load = loadCounters }: { load?: () => Promise<Counter[]> }) {
  const state = useLoad(load);
  return (
    <HomeSection id="human-cost" title="The Human Cost — Toll, Abductions, Captivity & Lifelines">
      <Loaded
        state={state}
        loading="Loading the figures…"
        failed="The figures could not be loaded"
        empty="No figures yet."
        isEmpty={(counters) => counters.length === 0}
      >
        {(counters) => (
          // Each card takes three rows (label, figure, footnote), shared across its row of cards
          // by subgrid. The list has no row gap, since a gap would also open inside each card;
          // the space between rows of cards is each item's bottom margin, and the list's negative
          // margin takes back the last row's, so the section ends where the others do.
          <ul className="-mb-4 grid gap-x-4 sm:grid-cols-2 lg:grid-cols-4">
            {counters.map((counter) => (
              <li key={counter.key} className="row-span-3 mb-4 grid grid-rows-subgrid gap-y-0">
                <CounterCard counter={counter} />
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </HomeSection>
  );
}
