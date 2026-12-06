import type { RouteObject } from "react-router";

import { Layout, type PageHandle } from "./frame/Layout.tsx";
import { About } from "./pages/About.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Placeholder } from "./pages/Placeholder.tsx";

/** Pages that will show sample data (R2–R6) carry the sample banner from now on. */
const sample = { sample: true } satisfies PageHandle;

/**
 * Every page of the site, by address, inside the shared frame (`Layout`). Each placeholder is
 * replaced by its real page in R2–R7; the addresses stay. `*` catches every other address.
 */
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      {
        index: true,
        handle: sample,
        element: (
          <Placeholder
            title="The Living Ledger"
            line="A public record of Russia's war on Ukrainian civilians, beside the record of those who withhold Ukraine's support."
          />
        ),
      },
      {
        path: "record",
        handle: sample,
        element: (
          <Placeholder
            title="The Record"
            line="Attacks on civilians, each confirmed by at least two independent sources."
          />
        ),
      },
      {
        path: "record/:id",
        handle: sample,
        element: <Placeholder title="Strike" line="One attack on civilians, with its sources." />,
      },
      {
        path: "withheld",
        handle: sample,
        element: (
          <Placeholder
            title="Withheld"
            line="Military and humanitarian support for Ukraine that was approved or paid for, and then held back."
          />
        ),
      },
      {
        path: "withheld/:id",
        handle: sample,
        element: (
          <Placeholder
            title="Withheld support"
            line="One hold, with who approved, paid for and holds it, and its sources."
          />
        ),
      },
      {
        path: "voices",
        handle: sample,
        element: (
          <Placeholder
            title="Public Voices"
            line="Public figures who call for Ukraine's surrender or repeat Kremlin claims, in their own words."
          />
        ),
      },
      {
        path: "voices/:slug",
        handle: sample,
        element: (
          <Placeholder
            title="Public voice"
            line="One person's public statements, word for word, each dated and linked."
          />
        ),
      },
      {
        path: "story",
        handle: sample,
        element: (
          <Placeholder
            title="The Changing Story"
            line="How the Kremlin's reasons for the war have changed, in its own words."
          />
        ),
      },
      { path: "about", element: <About /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
