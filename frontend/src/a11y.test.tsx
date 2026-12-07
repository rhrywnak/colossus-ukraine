import { screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";

import { homeLoaded, renderAt } from "./test/renderAt.tsx";
import { applyTheme, type Theme } from "./theme/theme.ts";

const PATHS = [
  "/",
  "/record",
  "/record?filter=children&year=2025",
  "/record?filter=homes&year=2025",
  "/record/S-2026-1128-01",
  "/record/S-2026-1130-01",
  "/record/S-2026-0101-01",
  "/withheld",
  "/withheld/H-01",
  "/withheld/H-02",
  "/withheld/H-99",
  "/voices",
  "/voices?category=denies-attacks",
  "/voices?role=official&category=not-a-nation",
  "/voices/example-host-three",
  "/voices/minister-example-two",
  "/voices/example-one",
  "/story",
  "/story#c-07",
  "/about",
  "/no-such-page",
];

const THEMES: Theme[] = ["light", "dark"];

/** Each rule axe finds broken, with the elements that break it. */
async function violations(): Promise<string[]> {
  // jsdom does no layout, so axe cannot measure colour contrast here; contrast.test.ts checks
  // every colour pair instead, and the browser check looks at each page in both themes.
  const results = await axe.run(document, { rules: { "color-contrast": { enabled: false } } });
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

describe("accessibility (axe)", () => {
  for (const theme of THEMES) {
    it.each(PATHS)(`%s breaks no rule in ${theme} mode`, async (path) => {
      applyTheme(theme, document.documentElement);
      renderAt(path);
      await screen.findByRole("heading", { level: 1 });
      // Home's sections load after its heading; axe checks the page once they are all there.
      if (path === "/") await homeLoaded();
      // The Record's list, and a strike page's sources (or its not-found page).
      if (path.startsWith("/record?") || path === "/record") await screen.findByRole("status");
      if (path.startsWith("/record/")) await screen.findByText(/^(Sources|Go to the home page)$/);
      // Withheld's lists, and a hold page's sources (or its not-found page).
      if (path === "/withheld") await screen.findByRole("status");
      if (path.startsWith("/withheld/")) await screen.findByText(/^(Sources|Go to the home page)$/);
      // Public Voices' list, and a person page's statements (or its not-found page).
      if (path.startsWith("/voices?") || path === "/voices") await screen.findByRole("status");
      if (path.startsWith("/voices/")) await screen.findByText(/^(Statements|Go to the home page)$/);
      // The Changing Story's timeline.
      if (path.startsWith("/story")) await screen.findByRole("list", { name: "Claims, oldest first" });
      expect(await violations()).toEqual([]);
    });
  }
});
