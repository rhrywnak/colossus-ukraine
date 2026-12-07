import { act, cleanup, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { pageHeading, renderAt } from "../test/renderAt.tsx";
import { TIMELINE_LABEL } from "./HoldTimeline.tsx";

const BANNER = /Every record on this site \(names, places, sources and numbers\) is invented for design\. Nothing in them is real\./;

/** Waits until a hold's page (or the not-found page) has its data on screen. */
async function holdLoaded(heading: string): Promise<void> {
  await screen.findByRole("heading", { level: 1, name: heading });
}

/** The facts under the heading, as "label: value". */
function facts(): string[] {
  return screen.getAllByRole("term").map((term) => `${term.textContent}: ${term.nextSibling?.textContent ?? ""}`);
}

/** The timeline's strike list, as the strike page each line opens. */
function timelineLinks(): string[] {
  const timeline = screen.getByRole("region", { name: TIMELINE_LABEL });
  return within(timeline)
    .getAllByRole("link")
    .map((link) => link.getAttribute("href") ?? "");
}

/** The timeline's dots (hidden from screen readers, so found by their title). */
function dots(): HTMLElement[] {
  const timeline = screen.getByRole("region", { name: TIMELINE_LABEL });
  return [...timeline.querySelectorAll<HTMLElement>("a[title]")];
}

describe("an ongoing hold's page", () => {
  it("opens straight from its URL with every field, the summary, the timeline and the sources", async () => {
    renderAt("/withheld/H-02");
    await holdLoaded("Sample air-defence package");
    expect(screen.getByText("H-02")).toBeTruthy();
    expect(screen.getByText("Held for 765 days")).toBeTruthy();
    expect(facts()).toEqual([
      "Amount: $500 million",
      "Approved by: Example Congress, 1 October 2024",
      "Paid for by: Example Country B",
      "Held by: Example Executive Office",
      "Held since: 1 November 2024",
    ]);
    expect(
      screen.getByText("Sample air-defence package, approved and paid for, then held back. Invented for design."),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Read the source at Example News" }).getAttribute("href")).toBe(
      "https://example.org/holds/h-02",
    );
    expect(screen.getByRole("link", { name: "Archived copy of the Example News source" }).getAttribute("href")).toBe(
      "https://example.org/archive/holds/h-02",
    );
    expect(screen.getByText("1 November 2024", { selector: "p span" })).toBeTruthy();
    expect(screen.getByText("6 December 2026 (today)")).toBeTruthy();
    await waitFor(() => {
      expect(document.title).toBe("Sample air-defence package — The Living Ledger");
    });
  });

  it("counts up with today", async () => {
    renderAt("/withheld/H-05", { today: "2026-12-07" });
    await holdLoaded("Sample armoured ambulances");
    expect(screen.getByText("Held for 97 days")).toBeTruthy();
  });
});

describe("an ongoing hold's timeline", () => {
  it("shows only the two-source strikes in its span, as a list and as dots", async () => {
    renderAt("/withheld/H-04");
    await holdLoaded("Sample power-grid repair parts");
    const expected = ["/record/S-2026-0822-01", "/record/S-2026-1020-01", "/record/S-2026-1128-01"];
    expect(timelineLinks()).toEqual(expected);
    expect(dots().map((dot) => dot.getAttribute("href"))).toEqual(expected);
    expect(screen.getByRole("link", { name: "28 November 2026 · Sample Town D" })).toBeTruthy();
  });

  it("opens the right strike page from each line of the list and from each dot", async () => {
    for (const [index, heading] of ["Sample Town C, 20 October 2026", "Sample Town D, 28 November 2026"].entries()) {
      const { router, user } = renderAt("/withheld/H-05");
      await holdLoaded("Sample armoured ambulances");
      const dot = dots()[index];
      if (dot === undefined) throw new Error(`no dot ${String(index)}`);
      await user.click(dot);
      await screen.findByRole("heading", { level: 1, name: heading });
      await act(() => router.navigate(-1));
      await holdLoaded("Sample armoured ambulances");
      const line = within(screen.getByRole("region", { name: TIMELINE_LABEL })).getAllByRole("link")[index];
      if (line === undefined) throw new Error(`no line ${String(index)}`);
      await user.click(line);
      await screen.findByRole("heading", { level: 1, name: heading });
      expect(router.state.location.pathname).toBe(dot.getAttribute("href"));
      cleanup();
    }
  });
});

describe("a hold page's links", () => {
  it("goes back to Withheld", async () => {
    const { router, user } = renderAt("/withheld/H-02");
    await holdLoaded("Sample air-defence package");
    expect(screen.getByRole("link", { name: "Report it" }).getAttribute("href")).toBe("/about#report");
    await user.click(screen.getByRole("link", { name: "Back to Withheld" }));
    expect(router.state.location.pathname).toBe("/withheld");
  });
});

describe("a released hold's page", () => {
  it("shows its release date and a total that does not grow", async () => {
    renderAt("/withheld/H-01", { today: "2030-01-01" });
    await holdLoaded("Sample artillery shells");
    expect(screen.getByText("Held for 170 days")).toBeTruthy();
    expect(facts()).toContain("Released on: 1 September 2024");
    // The timeline ends on the release day, not today.
    expect(screen.getByText("1 September 2024", { selector: "p span" })).toBeTruthy();
    expect(screen.queryByText(/\(today\)/)).toBeNull();
    expect(timelineLinks()).toEqual(["/record/S-2024-0610-01"]);
  });
});

describe("a hold with no strike in its span", () => {
  it("says so in place of the list", async () => {
    // On its first day, H-05's span holds no strike.
    renderAt("/withheld/H-05", { today: "2026-09-01" });
    await holdLoaded("Sample armoured ambulances");
    expect(screen.getByText("Held since today")).toBeTruthy();
    expect(screen.getByText("No strikes recorded in this period.")).toBeTruthy();
    expect(dots()).toEqual([]);
  });
});

describe("not found", () => {
  it("shows the not-found page, without the sample banner, for an unknown id", async () => {
    renderAt("/withheld/H-99");
    await holdLoaded("Page not found");
    expect(pageHeading()).toBe("Page not found");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    await waitFor(() => {
      expect(screen.queryByText(BANNER)).toBeNull();
    });
  });

  it("shows not-found for a hold dated after today, and logs it by its id", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    renderAt("/withheld/H-05", { today: "2026-08-31" });
    await holdLoaded("Page not found");
    await waitFor(() => {
      expect(warn.mock.calls.some(([message]) => String(message).includes("H-05"))).toBe(true);
    });
    warn.mockRestore();
  });
});

describe("keyboard alone on a hold's page", () => {
  it("reaches every link once, in reading order, the dots left out for the list", async () => {
    const { user } = renderAt("/withheld/H-04");
    await holdLoaded("Sample power-grid repair parts");
    const everyStop = [...document.querySelectorAll("a[href]:not([tabindex='-1']), button")];
    const names = everyStop.map((stop) => stop.getAttribute("aria-label") ?? stop.textContent);
    // 9 frame stops, then the page's own, then the footer's 3.
    expect(names.slice(9, -3)).toEqual([
      "← Back to Withheld",
      "22 August 2026 · Sample Town B",
      "20 October 2026 · Sample Town C",
      "28 November 2026 · Sample Town D",
      "Read the source at Example News",
      "Archived copy of the Example News source",
      "Report it",
    ]);
    const reached: Element[] = [];
    for (let i = 0; i < everyStop.length; i += 1) {
      await user.tab();
      if (document.activeElement) reached.push(document.activeElement);
    }
    expect(reached).toEqual(everyStop);
  });
});
