import { screen, within } from "@testing-library/react";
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
  { path: "/record/S-2026-0101-01", heading: "Strike" },
  { path: "/withheld/H-01", heading: "Withheld support" },
  { path: "/voices/example-one", heading: "Public voice" },
];

const BANNER = /Every name, place and number on this page is invented for design/;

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
    renderAt("/record/S-2026-0101-01");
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
    expect(pageHeading()).toBe(heading);
    // Home's heading is the opening line; its tab title is the site's name alone.
    const title = heading === HOME ? "The Living Ledger" : `${heading} — The Living Ledger`;
    await screen.findByRole("heading", { level: 1 });
    expect(document.title).toBe(title);
  });

  it.each(["/no-such-page", "/record/S-1/extra"])("%s shows the not-found page", async (path) => {
    const { router, user } = renderAt(path);
    expect(pageHeading()).toBe("Page not found");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Go to the home page" }));
    expect(router.state.location.pathname).toBe("/");
  });
});

describe("the sample banner", () => {
  it.each(PAGES.filter((page) => page.path !== "/about"))("is on $path", ({ path }) => {
    renderAt(path);
    expect(screen.getByText(BANNER)).toBeTruthy();
  });

  it.each(["/about", "/no-such-page"])("is not on %s", (path) => {
    renderAt(path);
    expect(screen.queryByText(BANNER)).toBeNull();
  });
});

describe("About", () => {
  it("shows the backend's release, as F0 did", async () => {
    renderAt("/about");
    expect(await screen.findByText("Backend 0.1.0 (test)")).toBeTruthy();
  });

  it.each(["Published by Roman Hrywnak", "How we check facts", "Report an error"])(
    "is where the footer's %s link goes",
    async (name) => {
      const { router, user } = renderAt("/record");
      await user.click(screen.getByRole("link", { name }));
      expect(router.state.location.pathname).toBe("/about");
    },
  );
});
