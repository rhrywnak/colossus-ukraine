import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Checks the theme colours in index.css against WCAG 2.2 AA in both themes: 4.5:1 for text,
 * 3:1 for the underline and focus ring. jsdom cannot see contrast on a rendered page, so the
 * colours are checked where they are defined. (Vitest runs in frontend/, and does not load
 * CSS through imports, so the file is read from disk.)
 */
const css = readFileSync(join(process.cwd(), "src", "index.css"), "utf8");

function block(selector: string): Map<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`index.css has no "${selector}" block`);
  const body = css.slice(start, css.indexOf("}", start));
  return new Map([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1] ?? "", m[2] ?? ""]));
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

/** [foreground, background, minimum ratio] */
const PAIRS: [string, string, number][] = [
  ["text", "page", 4.5],
  ["muted", "page", 4.5],
  ["text", "card", 4.5],
  ["muted", "card", 4.5],
  ["text", "subtle", 4.5],
  ["muted", "subtle", 4.5],
  ["accent", "page", 4.5],
  ["loss", "page", 4.5],
  // Home's figures and pills: loss red and injured amber on cards, returned emerald on the
  // pill's subtle background and on cards.
  ["loss", "card", 4.5],
  ["loss", "subtle", 4.5],
  ["injured", "card", 4.5],
  ["returned", "returned-bg", 4.5],
  ["returned", "card", 4.5],
  ["banner-text", "banner-bg", 4.5],
  // Accent links on cards (a strike page's sources), which also covers the hover border and the
  // focus ring on a card; and the current pill's text, the card colour on the accent fill.
  ["accent", "card", 4.5],
  ["card", "accent", 4.5],
  // The header bar: wordmark, nav and switch text, then the current-page underline and the
  // focus ring, which use the bar's gold in both themes.
  ["on-bar", "bar", 4.5],
  ["bar-accent", "bar", 3],
];

const THEMES = { light: block(":root"), dark: block(":root.dark") };

describe("theme colours", () => {
  for (const [name, tokens] of Object.entries(THEMES)) {
    it.each(PAIRS)(`${name}: %s on %s reaches %s:1`, (fg, bg, min) => {
      const [a, b] = [tokens.get(fg), tokens.get(bg)];
      if (a === undefined || b === undefined) throw new Error(`missing --${fg} or --${bg}`);
      expect(ratio(a, b)).toBeGreaterThanOrEqual(min);
    });
  }

  it("dark mode is the same whether it comes from the system or the switch", () => {
    expect(block(":root:not(.light)")).toEqual(THEMES.dark);
  });
});
