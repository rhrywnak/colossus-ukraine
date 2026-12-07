import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { PersonPage } from "./PersonPage.tsx";
import { Voices } from "./Voices.tsx";

/** One page alone at `path`, inside a router whose route gives it its `:slug`. */
function renderPage(path: string, page: ReactNode) {
  const router = createMemoryRouter(
    [
      { path: "/voices", element: page },
      { path: "/voices/:slug", element: page },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
}

const never = () => new Promise<never>(() => undefined);
const broken = () => Promise.reject(new Error("statement ST-1: archiveUrl is not an https link"));

describe("Public Voices' loading, empty and error lines", () => {
  it("while loading, with no one listed, and when the load fails", async () => {
    renderPage("/voices", <Voices load={never} />);
    expect(screen.getByText("Loading public voices…")).toBeTruthy();
    renderPage("/voices", <Voices load={() => Promise.resolve({ listed: [], roles: [], categories: [] })} />);
    expect(await screen.findByText("No public voices recorded yet.")).toBeTruthy();
    renderPage("/voices", <Voices load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Public voices could not be loaded: statement ST-1: archiveUrl is not an https link.",
    );
  });
});

describe("a person page with no statements", () => {
  it("says so under the Statements heading", async () => {
    const voice = {
      slug: "example-x",
      name: "Example X",
      role: { key: "analyst", label: "Analyst" },
      country: "Example Country A",
      organisation: "Example Institute",
      description: "A test voice.",
      reply: "",
      sample: true,
    };
    renderPage("/voices/example-x", <PersonPage load={() => Promise.resolve({ voice, statements: [] })} />);
    expect(await screen.findByText("No statements recorded yet.")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Statements" })).toBeTruthy();
  });
});

describe("a person page's loading and error lines", () => {
  it("while loading, and when the load fails", async () => {
    renderPage("/voices/senator-example-one", <PersonPage load={never} />);
    expect(screen.getByText("Loading the person's statements…")).toBeTruthy();
    renderPage("/voices/senator-example-one", <PersonPage load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "The person's statements could not be loaded: statement ST-1: archiveUrl is not an https link.",
    );
  });
});
