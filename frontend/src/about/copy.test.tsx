import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderAt } from "../test/renderAt.tsx";
import { BANNED, CAUSAL, ownWords } from "../test/words.ts";
import { CORRECTIONS, NO_CAUSATION, NOT_THIS, PEACE_BOUGHT, PURPOSE } from "./copy.ts";

/** Waits for About's lists, then returns its own words (frame and quotes left out). */
async function aboutWords(): Promise<string> {
  renderAt("/about");
  await screen.findByRole("list", { name: "The home page's counters" });
  await screen.findByText("No corrections yet.");
  return ownWords();
}

/** The text of one of About's sections, by its heading. */
function section(name: string): string {
  return screen.getByRole("region", { name }).textContent;
}

/**
 * The rules in the goal page's "What always holds" that a reader needs, with the R7 list, each
 * mapped to the words on About that state it and the section they are in.
 */
const RULES: [string, string, string][] = [
  ["every fact has a source", "How we check facts", "Every fact has a source. No source, no entry, and nothing made up."],
  [
    "two sources from different outlets",
    "How we check facts",
    "An attack on civilians is counted in the totals only once two sources from different outlets confirm it.",
  ],
  [
    "statements word for word, dated, linked and archived",
    "How we check facts",
    "A public statement is shown exactly as it was said, with its date, a link to where it was said and an archived copy",
  ],
  ["statements, not motives", "How we check facts", "We show what a person said or did. We do not claim to know why."],
  [
    "timelines, not causation",
    "How we check facts",
    "A hold on support and the deaths in the same period stand side by side. We do not say that one caused the other.",
  ],
  [
    "Kremlin claims beside the record",
    "How we check facts",
    "Each claim is shown with its source, and beside it what the record shows.",
  ],
  ["corrections in public", "Corrections", CORRECTIONS],
];

describe("About's own words", () => {
  it.each(RULES)("state the rule '%s' in plain words, under %s", async (_rule, name, words) => {
    await aboutWords();
    expect(section(name)).toContain(words);
  });

  it("leave the two operations rules (the homelab and PROD) off the page", async () => {
    const words = await aboutWords();
    expect(words).not.toMatch(/homelab|PROD\b|Cloudflare/);
  });

  it("keep the goal page's 'What it is for' and 'What it is not' as written", async () => {
    await aboutWords();
    expect(within(screen.getByRole("region", { name: "What it is for" })).getByText(PURPOSE)).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "What it is for" })).getByText(NOT_THIS)).toBeTruthy();
  });

  it("carry no label and no 'verified', but for the goal page's one phrase about a bought 'peace'", async () => {
    const words = await aboutWords();
    expect(PEACE_BOUGHT).toMatch(BANNED);
    expect(PURPOSE).toContain(PEACE_BOUGHT);
    expect(words.split(PEACE_BOUGHT)).toHaveLength(2);
    expect(words.replace(PEACE_BOUGHT, "")).not.toMatch(BANNED);
    expect(words).not.toMatch(/\bverif/i);
  });

  it("say 'caused' only in the one sentence that says the site does not claim it", async () => {
    const words = await aboutWords();
    expect(NO_CAUSATION).toMatch(CAUSAL);
    expect(words.split(NO_CAUSATION)).toHaveLength(2);
    expect(words.replace(NO_CAUSATION, "")).not.toMatch(CAUSAL);
  });
});
