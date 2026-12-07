import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { ClockContext } from "../data/clock.tsx";
import { hold } from "../test/records.ts";
import { HoldPage } from "./HoldPage.tsx";
import { Withheld } from "./Withheld.tsx";

/** One page alone at `path`, inside a router whose route gives it its `:id`, on 6 December 2026. */
function renderPage(path: string, page: ReactNode) {
  const router = createMemoryRouter(
    [
      { path: "/withheld", element: page },
      { path: "/withheld/:id", element: page },
    ],
    { initialEntries: [path] },
  );
  render(
    <ClockContext.Provider value={() => new Date("2026-12-06T12:00:00")}>
      <RouterProvider router={router} />
    </ClockContext.Provider>,
  );
}

const never = () => new Promise<never>(() => undefined);
const broken = () => Promise.reject(new Error("hold H-1: heldSince is not a date"));

describe("Withheld's loading, empty and error lines", () => {
  it("while loading, with no holds, and when the load fails", async () => {
    renderPage("/withheld", <Withheld load={never} />);
    expect(screen.getByText("Loading withheld support…")).toBeTruthy();
    renderPage("/withheld", <Withheld load={() => Promise.resolve([])} />);
    expect(await screen.findByText("No withheld support recorded yet.")).toBeTruthy();
    renderPage("/withheld", <Withheld load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Withheld support could not be loaded: hold H-1: heldSince is not a date.",
    );
  });

  it("with only released holds", async () => {
    const done = hold({ id: "H-1", heldSince: "2024-01-01", releasedOn: "2024-01-31" });
    renderPage("/withheld", <Withheld load={() => Promise.resolve([done])} />);
    expect(await screen.findByText("No support is being held back now.")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("0 ongoing · 1 released");
    expect(screen.getByRole("heading", { level: 2, name: "Released" })).toBeTruthy();
    expect(screen.getByText("Held for 30 days, released on 31 January 2024")).toBeTruthy();
  });
});

describe("a hold page's loading and error lines", () => {
  it("while loading, and when the load fails", async () => {
    renderPage("/withheld/H-01", <HoldPage load={never} />);
    expect(screen.getByText("Loading the hold…")).toBeTruthy();
    renderPage("/withheld/H-01", <HoldPage load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "The hold could not be loaded: hold H-1: heldSince is not a date.",
    );
  });
});
