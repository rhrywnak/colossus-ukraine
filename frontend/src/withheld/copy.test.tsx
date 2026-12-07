import { cleanup, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { listHolds } from "../data/data.ts";
import { renderAt } from "../test/renderAt.tsx";
import { TIMELINE_LABEL } from "./HoldTimeline.tsx";

/**
 * The site states what was done and when, never that one thing caused another (CLAUDE.md). On
 * the Withheld pages a hold and the Record's strikes meet only under the timeline's one label, so
 * no other text there may speak of a cause, a result or a death.
 */
const BANNED = /\b(because|caus\w*|led to|result\w*|cost\w*|killed|died|deaths?|lives)\b/i;

/** The page's own text, without the frame (nav, banner, footer). */
function pageText(): string {
  return screen.getByRole("main").textContent;
}

describe("the Withheld pages' copy", () => {
  it("has no causal or death words on /withheld", async () => {
    renderAt("/withheld");
    await screen.findByRole("status");
    expect(pageText()).not.toMatch(BANNED);
  });

  it("has no causal or death words on any hold page, and the timeline label word for word", async () => {
    for (const hold of await listHolds()) {
      renderAt(`/withheld/${hold.id}`);
      await screen.findByRole("heading", { level: 1, name: hold.what });
      expect(screen.getByRole("heading", { level: 2, name: TIMELINE_LABEL }).textContent).toBe(
        "Strikes recorded in the same period (from The Record)",
      );
      expect(pageText()).not.toMatch(BANNED);
      cleanup();
    }
  });
});
