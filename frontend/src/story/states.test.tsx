import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import type { StoryEntry } from "../data/story.ts";
import { Story } from "./Story.tsx";

/** The Changing Story on its own, with the loader a test gives it. */
function renderStory(load: () => Promise<StoryEntry[]>) {
  const router = createMemoryRouter([{ path: "/story", element: <Story load={load} /> }], {
    initialEntries: ["/story"],
  });
  render(<RouterProvider router={router} />);
}

describe("the Changing Story's states", () => {
  it("says it is loading while the claims are on their way", () => {
    renderStory(() => new Promise(() => undefined));
    expect(screen.getByText("Loading the Changing Story…")).toBeTruthy();
  });

  it("announces a failed load with its reason", async () => {
    renderStory(() => Promise.reject(new Error("claim c-01: has no source")));
    expect((await screen.findByRole("alert")).textContent).toBe(
      "The Changing Story could not be loaded: claim c-01: has no source.",
    );
  });

  it("says so when there are no claims", async () => {
    renderStory(() => Promise.resolve([]));
    expect(await screen.findByText("No claims recorded yet.")).toBeTruthy();
  });
});
