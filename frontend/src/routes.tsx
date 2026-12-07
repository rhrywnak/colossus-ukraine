import type { RouteObject } from "react-router";

import { Layout, type PageHandle } from "./frame/Layout.tsx";
import { Home } from "./home/Home.tsx";
import { About } from "./pages/About.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Placeholder } from "./pages/Placeholder.tsx";
import { Record } from "./record/Record.tsx";
import { StrikePage } from "./record/StrikePage.tsx";
import { HoldPage } from "./withheld/HoldPage.tsx";
import { Withheld } from "./withheld/Withheld.tsx";

/** Pages that will show sample data (R2–R6) carry the sample banner from now on. */
const sample = { sample: true } satisfies PageHandle;

/**
 * Every page of the site, by address, inside the shared frame (`Layout`). Each placeholder is
 * replaced by its real page in R4–R7 (Home arrived in R2, the Record in R3, Withheld in R4); the addresses stay. `*` catches every other address.
 */
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      {
        index: true,
        handle: sample,
        element: <Home />,
      },
      {
        path: "record",
        handle: sample,
        element: <Record />,
      },
      {
        path: "record/:id",
        handle: sample,
        element: <StrikePage />,
      },
      {
        path: "withheld",
        handle: sample,
        element: <Withheld />,
      },
      {
        path: "withheld/:id",
        handle: sample,
        element: <HoldPage />,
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
