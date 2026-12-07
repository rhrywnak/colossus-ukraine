import { Link, useSearchParams } from "react-router";

import { listStatements, listVoiceFilters, listVoices } from "../data/data.ts";
import type { Category } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import {
  countriesInUse,
  people,
  readVoicesQuery,
  rolesInUse,
  showingPeople,
  voicesList,
  voicesSearch,
  type Person,
} from "../data/voices.ts";
import { PageHeading } from "../pages/PageHeading.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { NoMotivesNote } from "../ui/NoMotivesNote.tsx";
import { PersonList } from "./PersonCard.tsx";
import { VoicesFilters } from "./VoicesFilters.tsx";

/** What Public Voices needs: the people listed, and the roles and categories its pills offer. */
export interface VoicesData {
  listed: Person[];
  roles: Category[];
  categories: Category[];
}

const loadVoices = async (): Promise<VoicesData> => {
  const [voices, statements, filters] = await Promise.all([listVoices(), listStatements(), listVoiceFilters()]);
  return { listed: people(voices, statements), roles: filters.roles, categories: filters.categories };
};

/** The pills, the count line and the grid (or the "no match" line) for the reader's choice. */
function VoicesList({ listed, roles, categories }: VoicesData) {
  const [params] = useSearchParams();
  const inUse = rolesInUse(listed, roles);
  const countries = countriesInUse(listed);
  const query = readVoicesQuery(params, inUse, countries, categories);
  const cards = voicesList(listed, query);
  // The choice as the page understands it (unknown values dropped), carried to each person page.
  const search = voicesSearch(query.role?.key ?? null, query.country, query.category?.key ?? null);

  return (
    <>
      <VoicesFilters roles={inUse} countries={countries} categories={categories} query={query} />
      {/* A status region, so a screen reader hears the new count when a pill changes the list. */}
      <p role="status" className="mb-4 font-mono text-xs text-muted">
        {showingPeople(cards.length)}
      </p>
      {cards.length === 0 ? (
        <p className="text-muted">
          No one matches these filters.{" "}
          <Link to="/voices" className="font-medium text-accent underline underline-offset-4">
            Show all people
          </Link>
        </p>
      ) : (
        <PersonList cards={cards} search={search} />
      )}
    </>
  );
}

/** Public Voices (`/voices`): every person with statements, narrowed by the pills in the URL. */
export function Voices({ load = loadVoices }: { load?: () => Promise<VoicesData> }) {
  const state = useLoad(load);
  return (
    <>
      <PageHeading
        title="Public Voices"
        line="Public figures who call for Ukraine's surrender or repeat Kremlin claims, in their own words."
      />
      <NoMotivesNote className="max-w-2xl" />
      <Loaded
        state={state}
        loading="Loading public voices…"
        failed="Public voices could not be loaded"
        empty="No public voices recorded yet."
        isEmpty={(data) => data.listed.length === 0}
      >
        {(data) => <VoicesList listed={data.listed} roles={data.roles} categories={data.categories} />}
      </Loaded>
    </>
  );
}
