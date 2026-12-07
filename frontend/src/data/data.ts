import {
  checkCategories,
  checkClaims,
  checkCounter,
  checkHold,
  checkList,
  checkMeta,
  checkStatement,
  checkStrike,
  checkStrikeFilters,
  checkVoice,
} from "./check.ts";
import { loadSample, type Loader } from "./sample.ts";
import type { Category, Claim, Counter, DataDate, Hold, Statement, Strike, StrikeFilter, Voice } from "./types.ts";

/**
 * The site's data, by the names the real API calls will have (`listStrikes()`,
 * `getStrike(id)`…). Pages call these and never read the fixtures. Each answer is checked
 * record by record (check.ts); a bad record rejects the Promise with a sentence naming it.
 * `load` is where the raw data comes from; tests pass their own, as `fetchHealth` takes a
 * `fetcher`.
 */

export async function listStrikes(load: Loader = loadSample): Promise<Strike[]> {
  const raw = await load();
  const { strike } = checkCategories(raw.categories);
  return checkList(raw.strikes, "strikes", (item) => checkStrike(item, strike));
}

/** One strike by its id, or `null` when there is none. */
export async function getStrike(id: string, load: Loader = loadSample): Promise<Strike | null> {
  return (await listStrikes(load)).find((strike) => strike.id === id) ?? null;
}

/** The Record's filters after "All", in the order its pills show them. */
export async function listStrikeFilters(load: Loader = loadSample): Promise<StrikeFilter[]> {
  return checkStrikeFilters((await load()).categories);
}

export async function listHolds(load: Loader = loadSample): Promise<Hold[]> {
  return checkList((await load()).holds, "holds", checkHold);
}

/** One hold by its id, or `null` when there is none. */
export async function getHold(id: string, load: Loader = loadSample): Promise<Hold | null> {
  return (await listHolds(load)).find((hold) => hold.id === id) ?? null;
}

export async function listVoices(load: Loader = loadSample): Promise<Voice[]> {
  const raw = await load();
  const { role } = checkCategories(raw.categories);
  return checkList(raw.voices, "public voices", (item) => checkVoice(item, role));
}

/** One public voice by its slug, or `null` when there is none. */
export async function getVoice(slug: string, load: Loader = loadSample): Promise<Voice | null> {
  return (await listVoices(load)).find((voice) => voice.slug === slug) ?? null;
}

/** What Public Voices' pills offer after "All": the roles and the statement categories, in the data's order. */
export async function listVoiceFilters(
  load: Loader = loadSample,
): Promise<{ roles: Category[]; categories: Category[] }> {
  const { role, statement } = checkCategories((await load()).categories);
  return { roles: role, categories: statement };
}

/** Every statement, each joined to the voice who made it and the claim it echoes, if any. */
export async function listStatements(load: Loader = loadSample): Promise<Statement[]> {
  const raw = await load();
  const { statement } = checkCategories(raw.categories);
  const [voices, claims] = await Promise.all([listVoices(load), listClaims(load)]);
  return checkList(raw.statements, "statements", (item) => checkStatement(item, statement, voices, claims));
}

/** The Changing Story's claims, in the data's order (the page orders them). */
export async function listClaims(load: Loader = loadSample): Promise<Claim[]> {
  return checkClaims((await load()).claims);
}

export async function listCounters(load: Loader = loadSample): Promise<Counter[]> {
  return checkList((await load()).counters, "counters", checkCounter);
}

/** The date the whole data set is as of. */
export async function dataAsOf(load: Loader = loadSample): Promise<DataDate> {
  return checkMeta((await load()).meta);
}
