import type { RouteObject } from "react-router";

import { Layout, type PageHandle } from "./frame/Layout.tsx";
import { Home } from "./home/Home.tsx";
import { About } from "./pages/About.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Record } from "./record/Record.tsx";
import { StrikePage } from "./record/StrikePage.tsx";
import { Story } from "./story/Story.tsx";
import { PersonPage } from "./voices/PersonPage.tsx";
import { Voices } from "./voices/Voices.tsx";
import { HoldPage } from "./withheld/HoldPage.tsx";
import { Withheld } from "./withheld/Withheld.tsx";

/** Pages that will show sample data (R2–R6) carry the sample banner from now on. */
const sample = { sample: true } satisfies PageHandle;

/**
 * Every page of the site, by address, inside the shared frame (`Layout`). About is a
 * placeholder until R7 (Home arrived in R2, the Record in R3, Withheld in R4, Public Voices in R5,
 * the Changing Story in R6); the addresses stay. `*` catches every other address.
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
      { path: "about", element: <About /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
