import type { RouteObject } from "react-router";

import { About } from "./about/About.tsx";
import { Layout, type PageHandle } from "./frame/Layout.tsx";
import { Home } from "./home/Home.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Record } from "./record/Record.tsx";
import { StrikePage } from "./record/StrikePage.tsx";
import { Story } from "./story/Story.tsx";
import { PersonPage } from "./voices/PersonPage.tsx";
import { Voices } from "./voices/Voices.tsx";
import { HoldPage } from "./withheld/HoldPage.tsx";
import { Withheld } from "./withheld/Withheld.tsx";

/**
 * Pages that show records carry the sample banner while the data set is sample data (Layout).
 * About lists the counters' sources and says how sample data is marked, so it carries it too.
 */
const sample = { sample: true } satisfies PageHandle;

/**
 * Every page of the site, by address, inside the shared frame (`Layout`). Home arrived in
 * R2, the Record in R3, Withheld in R4, Public Voices in R5, the Changing Story in R6 and About in
 * R7. `*` catches every other address.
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
        element: <Voices />,
      },
      {
        path: "voices/:slug",
        handle: sample,
        element: <PersonPage />,
      },
      {
        path: "story",
        handle: sample,
        element: <Story />,
      },
      { path: "about", handle: sample, element: <About /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
