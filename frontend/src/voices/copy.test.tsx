import { cleanup, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { listVoiceFilters, listVoices } from "../data/data.ts";
import { renderAt } from "../test/renderAt.tsx";
import { NO_MOTIVES } from "../ui/NoMotivesNote.tsx";

/**
 * The site's own words never describe a person's motives, loyalty or character (R5
 * instructions; UI reference §8). Such words may appear only inside a person's own words: the
 * quotes and the reply, which are removed before the check.
 */
const BANNED =
  /\b(traitors?|treason\w*|treacher\w*|puppets?|shills?|apologists?|agents?|stooges?|propagandists?|collaborators?|mouthpieces?|lackeys?|useful idiots?|sympathi[sz]ers?|\w*loyal\w*|paid by|bought|liars?|lies|lying|sell-?outs?|sold out)\b/i;

/** The page's own text, without the frame and without the quotes and the reply. */
function ownWords(): string {
  const main = screen.getByRole("main").cloneNode(true);
  if (!(main instanceof HTMLElement)) throw new Error("no main");
  for (const quote of main.querySelectorAll("q, blockquote")) quote.remove();
  return main.textContent;
}

describe("the Public Voices pages' own words", () => {
  it("are what the check looks for: the banned words are caught", () => {
    expect("a Kremlin puppet").toMatch(BANNED);
    expect("Senator Example One is disloyal").toMatch(BANNED);
    expect("We do not judge motives.").not.toMatch(BANNED);
  });

  it("on /voices, and under each category, carry the note and no word about motive or character", async () => {
    const { categories } = await listVoiceFilters();
    for (const search of ["", ...categories.map((c) => `?category=${c.key}`)]) {
      renderAt(`/voices${search}`);
      await screen.findByRole("status");
      expect(screen.getByText(NO_MOTIVES, { exact: false })).toBeTruthy();
      expect(ownWords()).not.toMatch(BANNED);
      cleanup();
    }
  });

  it("on every person page, carry the note, the reply box and no word about motive or character", async () => {
    for (const voice of await listVoices()) {
      renderAt(`/voices/${voice.slug}`);
      await screen.findByRole("heading", { level: 2, name: "Statements" });
      expect(screen.getByText(NO_MOTIVES, { exact: false })).toBeTruthy();
      expect(screen.getByRole("heading", { level: 2, name: "Right of reply" })).toBeTruthy();
      expect(ownWords()).not.toMatch(BANNED);
      cleanup();
    }
  });

  it("keep the note word for word", () => {
    expect(NO_MOTIVES).toBe(
      "We record what people said in public, word for word, with a link. We do not judge motives. Anyone listed may reply, and replies are shown.",
    );
  });
});
