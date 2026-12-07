import { useMemo } from "react";

import { dataAsOf } from "../data/data.ts";
import { loadSample, type Loader } from "../data/sample.ts";
import type { DataDate } from "../data/types.ts";
import { type LoadState, useLoad } from "../data/useLoad.ts";

/**
 * Whether what the site shows is sample data, from the data set's own `sample` flag (meta). The
 * sample banner and every sentence about sample data follow this one flag (R7 review), so when
 * real data replaces the sample, they all go without a code change.
 *
 * While the flag loads, or if it cannot be read, the answer is yes: a reader is never shown
 * invented records without being told, even for a moment.
 */
export function showsSampleData(state: LoadState<DataDate>): boolean {
  return state.kind !== "ready" || state.value.sample;
}

/** `showsSampleData` for a component; `load` is where the data set comes from. */
export function useSampleData(load: Loader = loadSample): boolean {
  const loadDate = useMemo(() => () => dataAsOf(load), [load]);
  return showsSampleData(useLoad(loadDate));
}
