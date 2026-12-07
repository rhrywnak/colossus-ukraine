import { useMemo } from "react";

import { listCorrections, listCounters, reportAddress } from "../data/data.ts";
import { loadSample, type Loader } from "../data/sample.ts";
import { useLoad } from "../data/useLoad.ts";
import { useSampleData } from "../frame/useSampleData.ts";
import { useScrollToAnchor } from "../frame/useScrollToAnchor.ts";
import { BackendStatus } from "../pages/BackendStatus.tsx";
import { PageHeading } from "../pages/PageHeading.tsx";
import { AboutSection } from "./AboutSection.tsx";
import { ABOUT_LINE } from "./copy.ts";
import { Corrections } from "./Corrections.tsx";
import { figureAnchor, FigureSources } from "./FigureSources.tsx";
import { ReportError } from "./ReportError.tsx";
import { Checks, Privacy, Publisher, Purpose } from "./Rules.tsx";

/** The sections' anchors, in page order: each is a link target from other pages. */
const SECTIONS = ["publisher", "purpose", "checks", "corrections", "report", "figures", "privacy", "status"];

/**
 * About (`/about`): who publishes the site, what it is for, how facts are checked, corrections,
 * how to report an error, where the counters' figures come from, privacy, and the backend's
 * release line from F0, small at the end. One reading column with one left edge.
 *
 * An anchor in the address (`/about#report`, `/about#figure-elderly`) lands on its section once
 * it is on screen, after all three lists have loaded. `load` is where the data set comes
 * from; tests pass their own.
 */
export function About({ load = loadSample }: { load?: Loader }) {
  const loaders = useMemo(
    () => ({
      counters: () => listCounters(load),
      corrections: () => listCorrections(load),
      address: () => reportAddress(load),
    }),
    [load],
  );
  const counters = useLoad(loaders.counters);
  const corrections = useLoad(loaders.corrections);
  const address = useLoad(loaders.address);
  const sample = useSampleData(load);

  const figures = counters.kind === "ready" ? counters.value.map((counter) => figureAnchor(counter.key)) : [];
  // Lands only once every list has stopped loading: a list that fills in later, above the
  // target, would push it down after the scroll (R7 code review).
  const settled = [counters, corrections, address].every((state) => state.kind !== "loading");
  useScrollToAnchor(settled ? [...SECTIONS, ...figures] : null);

  return (
    <div className="max-w-3xl">
      <PageHeading title="About" line={ABOUT_LINE} />
      <Publisher />
      <Purpose />
      <Checks sample={sample} />
      <Corrections state={corrections} />
      <ReportError state={address} />
      <FigureSources state={counters} />
      <Privacy />
      <AboutSection id="status" title="Site status" small>
        <div className="mt-2 text-sm">
          <BackendStatus />
        </div>
      </AboutSection>
    </div>
  );
}
