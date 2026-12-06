import { createContext, useContext } from "react";

import { isoDay } from "./time.ts";

/**
 * Where "now" comes from. Pages read today through `useToday()`, never `new Date()`, so a test
 * can wrap the site in a fixed clock and check day counts against a known date.
 */
export const ClockContext = createContext<() => Date>(() => new Date());

/** The reader's today, as `YYYY-MM-DD`. */
export function useToday(): string {
  return isoDay(useContext(ClockContext)());
}
