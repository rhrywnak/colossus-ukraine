import { act, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { pageHeading, renderAt } from "./test/renderAt.tsx";

const HOME = "Peace achieved through the slaughter and erasure of a nation is not peace.";

const NAV = [
  { name: "Home", path: "/", heading: HOME },
  { name: "The Record", path: "/record", heading: "The Record" },
  { name: "Withheld", path: "/withheld", heading: "Withheld" },
  { name: "Public Voices", path: "/voices", heading: "Public Voices" },
  { name: "The Changing Story", path: "/story", heading: "The Changing Story" },
  { name: "About", path: "/about", heading: "About" },
];

/** Every address the site answers, with the heading and tab title it shows. */
const PAGES = [
  ...NAV.map(({ path, heading }) => ({ path, heading })),
  { path: "/record/S-2026-1128-01", heading: "Sample Town D, 28 November 2026" },
  { path: "/withheld/H-01", heading: "Sample artillery shells" },
  { path: "/voices/senator-example-one", heading: "Senator Example One" },
];

const BANNER = /Every record on this site \(names, places, sources and numbers\) is invented for design\. Nothing in them is real\./;

function currentLinks(): string[] {
  const nav = screen.getByRole("navigation", { name: "Main" });
  return within(nav)
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "page")
    .map((link) => link.textContent);
}

describe("the nav", () => {
  it("opens each page at its own address and marks only that page as current", async () => {
    const { router, user } = renderAt("/");
    for (const page of NAV) {
      await user.click(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: page.name }));
      expect(router.state.location.pathname).toBe(page.path);
      expect(pageHeading()).toBe(page.heading);
      expect(currentLinks()).toEqual([page.name]);
    }
  });

  it("marks The Record on a strike's page", () => {
    renderAt("/record/S-2026-1128-01");
    expect(currentLinks()).toEqual(["The Record"]);
  });

  it("takes the wordmark home", async () => {
    const { router, user } = renderAt("/withheld");
    await user.click(screen.getByRole("link", { name: "The Living Ledger, home" }));
    expect(router.state.location.pathname).toBe("/");
  });
});

describe("every address", () => {
  it.each(PAGES)("$path opens straight from its address, with its tab title", async ({ path, heading }) => {
    renderAt(path);
    // A strike's page names it once its data is in.
    await screen.findByRole("heading", { level: 1, name: heading });
    expect(pageHeading()).toBe(heading);
    // Home's heading is the opening line; its tab title is the site's name alone.
    const title = heading === HOME ? "The Living Ledger" : `${heading} — The Living Ledger`;
    // The page sets the tab title in an effect, just after its heading is on screen.
    await waitFor(() => {
      expect(document.title).toBe(title);
    });
  });

  it.each(["/no-such-page", "/record/S-1/extra", "/record/S-1999-0101-01"])("%s shows the not-found page", async (path) => {
    const { router, user } = renderAt(path);
    await screen.findByRole("heading", { level: 1, name: "Page not found" });
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Go to the home page" }));
    expect(router.state.location.pathname).toBe("/");
  });
});

describe("the sample banner", () => {
  it.each(PAGES)("is on $path", ({ path }) => {
    renderAt(path);
    expect(screen.getByText(BANNER)).toBeTruthy();
  });

  it.each(["/no-such-page"])("is not on %s", (path) => {
    renderAt(path);
    expect(screen.queryByText(BANNER)).toBeNull();
  });

  it("is not on the not-found page for an unknown strike, and comes back on the next strike", async () => {
    const { user } = renderAt("/record/S-1999-0101-01");
    await screen.findByRole("heading", { level: 1, name: "Page not found" });
    // The page tells the frame once it has rendered, so the banner goes one render later.
    await waitFor(() => {
      expect(screen.queryByText(BANNER)).toBeNull();
    });
    await user.click(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "The Record" }));
    await screen.findByText("Showing 12 strikes");
    expect(screen.getByText(BANNER)).toBeTruthy();
  });

  it("comes back when the reader goes straight from an unknown strike to a real one", async () => {
    const { router } = renderAt("/record/S-1999-0101-01");
    await screen.findByRole("heading", { level: 1, name: "Page not found" });
    // Same route, new :id (as the browser's back and forward do): the old "not found" must not
    // be shown, or reported, under the new address.
    await act(() => router.navigate("/record/S-2026-1128-01"));
    await screen.findByRole("heading", { level: 1, name: "Sample Town D, 28 November 2026" });
    expect(screen.getByText(BANNER)).toBeTruthy();
  });
});

describe("About", () => {
  it("shows the backend's release, as F0 did", async () => {
    renderAt("/about");
    expect(await screen.findByText("Backend 0.1.0 (test)")).toBeTruthy();
  });

  it.each([
    ["Published by Roman Hrywnak", "#publisher"],
    ["How we check facts", "#checks"],
    ["Report an error", "#report"],
  ])("is where the footer's %s link goes, to %s", async (name, hash) => {
    const { router, user } = renderAt("/record");
    await user.click(within(screen.getByRole("contentinfo")).getByRole("link", { name }));
    expect(router.state.location.pathname).toBe("/about");
    expect(router.state.location.hash).toBe(hash);
  });
});
