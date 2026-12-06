import { screen } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";

import { homeLoaded, renderAt } from "./test/renderAt.tsx";
import { applyTheme, type Theme } from "./theme/theme.ts";

const PATHS = [
  "/",
  "/record",
  "/record/S-2026-0101-01",
  "/withheld",
  "/withheld/H-01",
  "/voices",
  "/voices/example-one",
  "/story",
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
      expect(await violations()).toEqual([]);
    });
  }
});
