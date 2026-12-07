import { useState } from "react";
import { Outlet, useLocation, useMatches } from "react-router";

import { loadSample, type Loader } from "../data/sample.ts";
import { Footer } from "./Footer.tsx";
import { Header } from "./Header.tsx";
import { NotFoundContext } from "./notFound.ts";
import { SampleBanner } from "./SampleBanner.tsx";
import { useSampleData } from "./useSampleData.ts";

/** What a route may say about itself in its `handle`: whether it shows sample data. */
export interface PageHandle {
  sample: boolean;
}

function showsSample(handle: unknown): boolean {
  return typeof handle === "object" && handle !== null && "sample" in handle && handle.sample === true;
}

/**
 * The frame around every page: skip link, header, the sample banner where the page shows
 * sample data, the page itself (`<Outlet>`), and the footer. The banner needs both: a page that
 * shows records (its route's handle) and a data set that is still sample data (its own flag,
 * useSampleData). `load` is where the data set comes from; tests pass their own.
 */
export function Layout({ load = loadSample }: { load?: Loader }) {
  const { pathname } = useLocation();
  // The address a page reported as not found (notFound.ts): no banner there.
  const [notFoundAt, setNotFoundAt] = useState<string | null>(null);
  const routeShowsSample = useMatches().some((match) => showsSample(match.handle));
  const sampleData = useSampleData(load);
  const sample = routeShowsSample && sampleData && notFoundAt !== pathname;

  return (
    <NotFoundContext.Provider value={setNotFoundAt}>
      <div className="flex min-h-screen flex-col bg-page text-text">
        <a
          href="#content"
          // It appears over the graphite bar, so its focus ring takes the bar's gold, as the
          // header's own links do.
          className="sr-only z-40 rounded-md bg-card px-4 py-2 text-text [--accent:var(--bar-accent)] focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:px-4 focus:py-2"
        >
          Skip to the content
        </a>
        <Header />
        {sample && <SampleBanner />}
        <main id="content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 outline-none sm:px-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </NotFoundContext.Provider>
  );
}
