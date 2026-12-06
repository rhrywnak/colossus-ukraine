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
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {counters.map((counter) => (
              <li key={counter.key}>
                <CounterCard counter={counter} />
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </HomeSection>
  );
}
