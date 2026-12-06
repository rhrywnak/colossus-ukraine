import { dataAsOf } from "../data/data.ts";
import { formatDate } from "../data/time.ts";
import type { DataDate } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { SampleTag } from "../ui/SampleTag.tsx";

const loadDate = () => dataAsOf();

/**
 * The footer's "Data as of" line. While it loads, or if it fails, it is left out: the footer
 * never shows an error, and the pages' own sections say when their data cannot be read.
 */
export function DataAsOf({ load = loadDate }: { load?: () => Promise<DataDate> }) {
  const state = useLoad(load);
  if (state.kind !== "ready") return null;
  return (
    <li className="flex items-center gap-2">
      Data as of {formatDate(state.value.date)} {state.value.sample && <SampleTag />}
    </li>
  );
}
