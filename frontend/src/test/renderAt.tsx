import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";

import { ClockContext } from "../data/clock.tsx";
import { routes } from "../routes.tsx";

/** The "today" every page test sees unless it names its own: 6 December 2026. */
export const TODAY = "2026-12-06";

/**
 * Renders the real site at `path`, as if the reader had opened that address on `today`
 * (`YYYY-MM-DD`), and returns the router (to read the address) and a user who types and clicks.
 */
export function renderAt(path: string, { today = TODAY }: { today?: string } = {}) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const user = userEvent.setup();
  // Noon on that day, so the reader's calendar day is `today` in any time zone near UTC.
  const now = () => new Date(`${today}T12:00:00`);
  render(
    <ClockContext.Provider value={now}>
      <RouterProvider router={router} />
    </ClockContext.Provider>,
  );
  return { router, user };
}

/** The page's own heading. */
export function pageHeading(): string {
  return screen.getByRole("heading", { level: 1 }).textContent;
}

/** Waits until every section of Home has its data on screen. */
export async function homeLoaded(): Promise<void> {
  await screen.findByText("Total civilians killed and injured");
  await screen.findByText("Civilians killed in the same period (from The Record)");
  await screen.findByText("Sample Town D, Sample Region North");
  await screen.findByText("“Every new aid package only delays the inevitable.”");
  await screen.findByText(/^Data as of/);
}
