import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderAt } from "../test/renderAt.tsx";
import { BANNED, CAUSAL, ownWords } from "../test/words.ts";
import { STORY_NOTE } from "./Story.tsx";

/**
 * The Changing Story's own words say what was said, by whom and when, and what the record shows.
 * They never call a claim a lie or a person by a label, and never say one thing caused another
 * (R6 instructions). The claim makers' own words, in `<blockquote>`, are left out of the check.
 */
describe("the Changing Story's own words", () => {
  it("are what the checks look for", () => {
    expect("a Kremlin lie").toMatch(BANNED);
    expect("a state propagandist").toMatch(BANNED);
    expect("which led to the attack").toMatch(CAUSAL);
    expect("because of the alliance").toMatch(CAUSAL);
    expect("Six days later, two sample outlets reported the attack beginning.").not.toMatch(CAUSAL);
  });

  it("carry no label and no word of cause, outside the quotes", async () => {
    renderAt("/story");
    await screen.findByRole("list", { name: "Claims, oldest first" });
    const words = ownWords();
    expect(words).not.toMatch(BANNED);
    expect(words).not.toMatch(CAUSAL);
  });

  it("keep the note word for word", () => {
    expect(STORY_NOTE).toBe(
      "Each claim is shown with the date it was first made, who made it and a source. Under it is what the record shows instead.",
    );
  });
});
