import { cleanup, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { pageHeading, renderAt } from "../test/renderAt.tsx";

const LINE = "Military and humanitarian support for Ukraine that was approved or paid for, and then held back.";

/** Waits for the holds, then returns every card link in page order. */
async function cards(): Promise<HTMLElement[]> {
  await screen.findByRole("status");
  return within(screen.getByRole("main"))
    .getAllByRole("link")
    .filter((link) => link.getAttribute("href")?.startsWith("/withheld/"));
}

describe("Withheld", () => {
  it("opens with its heading, line and count line", async () => {
    renderAt("/withheld");
    await cards();
    expect(pageHeading()).toBe("Withheld");
    expect(screen.getByText(LINE)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("4 ongoing · 1 released");
  });

  it("lists ongoing holds longest-held first, then the released one under its heading", async () => {
    renderAt("/withheld");
    const ids = (await cards()).map((card) => card.getAttribute("href"));
    expect(ids).toEqual(["/withheld/H-02", "/withheld/H-03", "/withheld/H-04", "/withheld/H-05", "/withheld/H-01"]);
    const releasedSection = screen.getByRole("region", { name: "Released" });
    expect(
      within(releasedSection)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/withheld/H-01"]);
  });

  it("shows every field on an ongoing card", async () => {
    renderAt("/withheld");
    const [first] = await cards();
    expect(first?.textContent).toBe(
      "Sample air-defence package$500 millionApproved by Example Congress, 1 October 2024" +
        "Paid for by Example Country BHeld by Example Executive OfficeSince 1 November 2024Held for 765 days",
    );
  });
});

describe("Withheld's day counts and links", () => {
  it("counts ongoing holds up from their start, and keeps the released total fixed", async () => {
    const counts = async () =>
      (await cards()).map((card) => /Held for [\d,]+ days(, released on .*)?$/.exec(card.textContent)?.[0]);
    renderAt("/withheld", { today: "2026-12-06" });
    expect(await counts()).toEqual([
      "Held for 765 days",
      "Held for 544 days",
      "Held for 289 days",
      "Held for 96 days",
      "Held for 170 days, released on 1 September 2024",
    ]);
    cleanup();
    renderAt("/withheld", { today: "2026-12-07" });
    expect(await counts()).toEqual([
      "Held for 766 days",
      "Held for 545 days",
      "Held for 290 days",
      "Held for 97 days",
      "Held for 170 days, released on 1 September 2024",
    ]);
  });

  it("opens each hold's page from its card", async () => {
    const { router, user } = renderAt("/withheld");
    const [, second] = await cards();
    if (second === undefined) throw new Error("no second card");
    await user.click(second);
    expect(router.state.location.pathname).toBe("/withheld/H-03");
    await screen.findByRole("heading", { level: 1, name: "Sample field-hospital equipment" });
  });

  it("leaves out a hold dated after today, as Home does, and logs it by its id", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    renderAt("/withheld", { today: "2026-08-31" });
    const ids = (await cards()).map((card) => card.getAttribute("href"));
    expect(ids).not.toContain("/withheld/H-05");
    expect(screen.getByRole("status").textContent).toBe("3 ongoing · 1 released");
    await waitFor(() => {
      expect(warn.mock.calls.some(([message]) => String(message).includes("H-05"))).toBe(true);
    });
    warn.mockRestore();
  });
});

describe("keyboard alone on Withheld", () => {
  it("reaches every card after the frame, in page order", async () => {
    const { user } = renderAt("/withheld");
    const every = await cards();
    // 9 frame stops (skip link, wordmark, 6 nav links, theme switch), then the five cards.
    for (let i = 0; i < 9; i += 1) await user.tab();
    const reached: Element[] = [];
    for (let i = 0; i < every.length; i += 1) {
      await user.tab();
      if (document.activeElement) reached.push(document.activeElement);
    }
    expect(reached).toEqual(every);
  });
});
