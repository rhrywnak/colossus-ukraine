import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";

import { routes } from "../routes.tsx";

/**
 * Renders the real site at `path`, as if the reader had opened that address, and returns the
 * router (to read the address) and a user who types and clicks.
 */
export function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);
  return { router, user };
}

/** The page's own heading. */
export function pageHeading(): string {
  return screen.getByRole("heading", { level: 1 }).textContent;
}
