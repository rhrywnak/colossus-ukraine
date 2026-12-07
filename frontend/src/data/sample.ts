import categories from "../fixtures/categories.json";
import claims from "../fixtures/claims.json";
import corrections from "../fixtures/corrections.json";
import counters from "../fixtures/counters.json";
import holds from "../fixtures/holds.json";
import meta from "../fixtures/meta.json";
import statements from "../fixtures/statements.json";
import strikes from "../fixtures/strikes.json";
import voices from "../fixtures/voices.json";

/**
 * The sample data set: the only module that imports `src/fixtures/` (eslint enforces it).
 * Each value is handed on as `unknown`, so it reaches a page only through the checks in
 * check.ts, exactly as the real API's answers will.
 */
export interface RawSet {
  categories: unknown;
  claims: unknown;
  corrections: unknown;
  counters: unknown;
  holds: unknown;
  meta: unknown;
  statements: unknown;
  strikes: unknown;
  voices: unknown;
}

/** Where the data layer reads from: the sample set now, the API later. */
export type Loader = () => Promise<RawSet>;

export const loadSample: Loader = () =>
  Promise.resolve({ categories, claims, corrections, counters, holds, meta, statements, strikes, voices });
