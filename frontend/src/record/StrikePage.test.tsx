import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { pageHeading, renderAt } from "../test/renderAt.tsx";
import { Record } from "./Record.tsx";
import { StrikePage } from "./StrikePage.tsx";
import { ONE_SOURCE } from "./StrikeSources.tsx";

async function strikeLoaded(heading: string): Promise<void> {
  await screen.findByRole("heading", { level: 1, name: heading });
}

function href(name: string): string | null {
  return screen.getByRole("link", { name }).getAttribute("href");
}

describe("a strike's page", () => {
  it("loads straight from its URL with the place, date, facts, numbers, summary and sources", async () => {
    renderAt("/record/S-2024-0215-01");
    await strikeLoaded("Sample Town A, 15 February 2024");
    await waitFor(() => {
      expect(document.title).toBe("Sample Town A, 15 February 2024 — The Living Ledger");
    });
    const main = screen.getByRole("main").textContent;
    expect(main).toContain("S-2024-0215-01");
    for (const fact of ["What was hitHomes", "RegionSample Region North", "WeaponSample missile"]) {
      expect(main).toContain(fact);
    }
    for (const figure of ["Killed10", "Injured20", "Children among them2"]) expect(main).toContain(figure);
    expect(screen.getByRole("heading", { level: 2, name: "Summary" })).toBeTruthy();
    expect(screen.getByText("A sample strike on a block of flats, invented for design.")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Sources" })).toBeTruthy();
    expect(main).toContain("Example News");
    expect(screen.getAllByText("Published 15 February 2024")).toHaveLength(2);
    expect(href("Read the source at Example News")).toBe("https://example.org/strikes/s-2024-0215-01/1");
    expect(href("Archived copy of the Example News source")).toBe(
      "https://example.org/archive/strikes/s-2024-0215-01/1",
    );
    expect(href("Read the source at Sample Wire")).toBe("https://example.org/strikes/s-2024-0215-01/2");
    expect(screen.getByRole("link", { name: "Read the source at Sample Wire" }).getAttribute("rel")).toBe("noreferrer");
    expect(screen.queryByText(ONE_SOURCE)).toBeNull();
    expect(screen.queryByText("Needs a second source")).toBeNull();
  });

  it("marks a one-source strike, and leaves out the weapon when none was reported", async () => {
    renderAt("/record/S-2026-1130-01");
    await strikeLoaded("Sample Town H, 30 November 2026");
    expect(screen.getByText(ONE_SOURCE)).toBeTruthy();
    expect(ONE_SOURCE).toBe(
      "This strike has one source so far. It is not counted in the totals until a second, independent source confirms it.",
    );
    expect(screen.getByText("Needs a second source")).toBeTruthy();
    expect(screen.getByRole("main").textContent).not.toContain("Weapon");
    expect(screen.getByRole("main").textContent).toContain("Children among them0");
  });

});

describe("a strike page's links", () => {
  it("ends with a link to report an error", async () => {
    const { router, user } = renderAt("/record/S-2026-1128-01");
    await strikeLoaded("Sample Town D, 28 November 2026");
    expect(screen.getByText(/See an error\?/)).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Report it" }));
    expect(router.state.location.pathname).toBe("/about");
    expect(router.state.location.hash).toBe("#report");
  });

  it("goes back to the whole Record when opened from its own URL", async () => {
    renderAt("/record/S-2026-1128-01");
    await strikeLoaded("Sample Town D, 28 November 2026");
    expect(href("Back to the Record")).toBe("/record");
  });

  it("goes back to the filtered list the reader came from", async () => {
    const { router, user } = renderAt("/record?filter=children&year=2026");
    await screen.findByRole("status");
    await user.click(screen.getByRole("link", { name: /Sample Town D/ }));
    await strikeLoaded("Sample Town D, 28 November 2026");
    expect(router.state.location.pathname).toBe("/record/S-2026-1128-01");
    expect(router.state.location.search).toBe("");
    await user.click(screen.getByRole("link", { name: "Back to the Record" }));
    expect(router.state.location.pathname).toBe("/record");
    expect(router.state.location.search).toBe("?filter=children&year=2026");
  });

  it("shows the not-found page for an unknown id", async () => {
    renderAt("/record/S-2026-0101-01");
    await strikeLoaded("Page not found");
    expect(pageHeading()).toBe("Page not found");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
  });
});

/** One page alone at `path`, inside a router whose route gives it its `:id`. */
function renderPage(path: string, page: ReactNode) {
  const router = createMemoryRouter(
    [
      { path: "/record", element: page },
      { path: "/record/:id", element: page },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
}

const never = () => new Promise<never>(() => undefined);
const broken = () => Promise.reject(new Error("strike S-1: killed is not a whole number"));

describe("loading and error lines", () => {
  it("the Record", async () => {
    renderPage("/record", <Record load={never} />);
    expect(screen.getByText("Loading the Record…")).toBeTruthy();
    renderPage("/record", <Record load={() => Promise.resolve({ strikes: [], filters: [] })} />);
    expect(await screen.findByText("No strikes in the Record yet.")).toBeTruthy();
    renderPage("/record", <Record load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "The Record could not be loaded: strike S-1: killed is not a whole number.",
    );
  });

  it("a strike's page", async () => {
    renderPage("/record/S-2026-1128-01", <StrikePage load={never} />);
    expect(screen.getByText("Loading the strike…")).toBeTruthy();
    renderPage("/record/S-2026-1128-01", <StrikePage load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "The strike could not be loaded: strike S-1: killed is not a whole number.",
    );
  });
});
