import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { listStrikes } from "../data/data.ts";
import { confirmed, killedSince } from "../data/select.ts";
import { homeLoaded, pageHeading, renderAt } from "../test/renderAt.tsx";

/** Every strike in the sample data, newest first. */
const ALL = [
  "S-2026-1130-01",
  "S-2026-1128-01",
  "S-2026-1020-01",
  "S-2026-0822-01",
  "S-2026-0214-01",
  "S-2025-1003-01",
  "S-2025-0718-01",
  "S-2025-0405-01",
  "S-2025-0120-01",
  "S-2024-1012-01",
  "S-2024-0610-01",
  "S-2024-0215-01",
];

/** What each pill shows, newest first. */
const BY_PILL: [string, string, string[]][] = [
  ["All", "", ALL],
  ["Children", "?filter=children", ["S-2026-1128-01", "S-2026-0822-01", "S-2025-0405-01", "S-2025-0120-01", "S-2024-0215-01"]],
  ["Homes", "?filter=homes", ["S-2026-0822-01", "S-2024-0215-01"]],
  ["Hospitals and schools", "?filter=hospitals-schools", ["S-2026-1020-01", "S-2025-0405-01", "S-2024-0610-01"]],
  ["Power, heat and water", "?filter=power-heat-water", ["S-2026-1128-01", "S-2025-0718-01", "S-2025-0120-01", "S-2024-1012-01"]],
];

/** The strike cards on screen, by the id each opens. */
function cardIds(): string[] {
  return within(screen.getByRole("main"))
    .queryAllByRole("link")
    .map((link) => link.getAttribute("href") ?? "")
    .filter((href) => href.startsWith("/record/S-"))
    .map((href) => href.slice("/record/".length));
}

function pills(group: "Filter by what was hit" | "Filter by year") {
  return within(screen.getByRole("group", { name: group }));
}

function current(group: "Filter by what was hit" | "Filter by year"): string[] {
  return pills(group)
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "true")
    .map((link) => link.textContent);
}

async function recordLoaded(): Promise<void> {
  await screen.findByRole("status");
}

describe("the Record", () => {
  it("opens with its heading and line, every strike newest first, and the count", async () => {
    renderAt("/record");
    await recordLoaded();
    expect(pageHeading()).toBe("The Record");
    expect(
      screen.getByText(
        "Attacks on civilians, each with its sources. A strike is counted in the totals once two independent sources confirm it.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Showing 12 strikes");
    expect(cardIds()).toEqual(ALL);
    expect(current("Filter by what was hit")).toEqual(["All"]);
    expect(current("Filter by year")).toEqual(["All years"]);
    expect(pills("Filter by year").getAllByRole("link").map((l) => l.textContent)).toEqual([
      "All years",
      "2026",
      "2025",
      "2024",
    ]);
  });

  it("shows each card's date, place, what was hit, toll with children, and source count", async () => {
    renderAt("/record");
    await recordLoaded();
    const card = screen.getByRole("link", { name: /Sample Town D, Sample Region North.*Power/ });
    expect(card.textContent).toBe(
      "28 November 2026Sample Town D, Sample Region NorthPower20 killed · 50 injured, including 5 children2 sources",
    );
    const noChildren = screen.getByRole("link", { name: /Sample Town G/ });
    expect(noChildren.textContent).toContain("20 killed · 40 injured2 sources");
    expect(noChildren.textContent).not.toContain("including");
  });

  it("tags exactly the strikes with one source", async () => {
    renderAt("/record");
    await recordLoaded();
    const tagged = screen
      .getAllByText("Needs a second source")
      .map((tag) => tag.closest("a")?.getAttribute("href"));
    expect(tagged).toEqual(["/record/S-2026-1130-01", "/record/S-2024-1012-01"]);
    expect(screen.getByRole("link", { name: /Sample Town H/ }).textContent).toContain("1 source");
  });

});

describe("the Record's filters", () => {
  it.each(BY_PILL)("narrows to %s, with the filter in the URL", async (label, search, ids) => {
    const { router, user } = renderAt("/record?year=1999");
    await recordLoaded();
    await user.click(pills("Filter by what was hit").getByRole("link", { name: label }));
    expect(router.state.location.search).toBe(search);
    expect(cardIds()).toEqual(ids);
    expect(current("Filter by what was hit")).toEqual([label]);
    expect(screen.getByRole("status").textContent).toBe(`Showing ${String(ids.length)} strikes`);
  });

  it.each([
    ["2026", ALL.filter((id) => id.startsWith("S-2026"))],
    ["2025", ALL.filter((id) => id.startsWith("S-2025"))],
    ["2024", ALL.filter((id) => id.startsWith("S-2024"))],
  ])("narrows to the year %s, keeping the filter", async (year, ids) => {
    const { router, user } = renderAt("/record");
    await recordLoaded();
    await user.click(pills("Filter by year").getByRole("link", { name: year }));
    expect(router.state.location.search).toBe(`?year=${year}`);
    expect(cardIds()).toEqual(ids);
    await user.click(pills("Filter by what was hit").getByRole("link", { name: "Children" }));
    expect(router.state.location.search).toBe(`?filter=children&year=${year}`);
    expect(cardIds()).toEqual(ids.filter((id) => BY_PILL[1]?.[2].includes(id)));
    await user.click(pills("Filter by year").getByRole("link", { name: "All years" }));
    expect(router.state.location.search).toBe("?filter=children");
  });

});

describe("the Record's URL", () => {
  it("opens a shared, filtered URL with the same list", async () => {
    renderAt("/record?filter=hospitals-schools&year=2026");
    await recordLoaded();
    expect(cardIds()).toEqual(["S-2026-1020-01"]);
    expect(screen.getByRole("status").textContent).toBe("Showing 1 strike");
    expect(current("Filter by what was hit")).toEqual(["Hospitals and schools"]);
    expect(current("Filter by year")).toEqual(["2026"]);
  });

  it.each(["?filter=nope&year=1999", "?year=abc", "?filter="])("reads %s as All, without an error", async (search) => {
    renderAt(`/record${search}`);
    await recordLoaded();
    expect(cardIds()).toEqual(ALL);
    expect(current("Filter by what was hit")).toEqual(["All"]);
    expect(current("Filter by year")).toEqual(["All years"]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("says when nothing matches, with a link that clears the filters", async () => {
    const { router, user } = renderAt("/record?filter=homes&year=2025");
    await recordLoaded();
    expect(screen.getByRole("status").textContent).toBe("Showing 0 strikes");
    expect(screen.getByText(/No strikes match these filters\./)).toBeTruthy();
    expect(cardIds()).toEqual([]);
    await user.click(screen.getByRole("link", { name: "Show all strikes" }));
    expect(router.state.location.pathname).toBe("/record");
    expect(router.state.location.search).toBe("");
    expect(cardIds()).toEqual(ALL);
  });
});

describe("Home's counter 2 and the Record", () => {
  it("opens the Record filtered to strikes in which children were killed or injured", async () => {
    const { user } = renderAt("/");
    await homeLoaded();
    await user.click(screen.getByRole("link", { name: /Children killed and injured/ }));
    await recordLoaded();
    expect(current("Filter by what was hit")).toEqual(["Children"]);
    expect(cardIds()).toEqual(BY_PILL[1]?.[2]);
  });

  it("leaves the one-source strikes out of Home's same-period figure", async () => {
    const strikes = await listStrikes();
    const unconfirmed = strikes.filter((strike) => !confirmed(strike)).map((strike) => strike.id);
    expect(unconfirmed).toEqual(["S-2024-1012-01", "S-2026-1130-01"]);
    // Home shows 85 (Home.test.tsx): every strike since the hold began would be 90, and the
    // difference is S-2026-1130-01's 5 killed.
    const everyKilled = strikes.filter((s) => s.date >= "2024-11-01").reduce((sum, s) => sum + s.killed, 0);
    expect(everyKilled).toBe(90);
    expect(killedSince(strikes, "2024-11-01")).toBe(85);
  });
});

describe("keyboard alone on the Record", () => {
  it("reaches every pill, year, card and link, in reading order", async () => {
    const { router, user } = renderAt("/record");
    await recordLoaded();
    const everyStop = [...document.querySelectorAll("a[href], button")];
    // 9 frame stops, 5 + 4 pills, 12 cards, 3 footer links.
    expect(everyStop).toHaveLength(33);
    const reached: Element[] = [];
    for (let i = 0; i < everyStop.length; i += 1) {
      await user.tab();
      if (document.activeElement) reached.push(document.activeElement);
    }
    expect(reached).toEqual(everyStop);

    pills("Filter by what was hit").getByRole("link", { name: "Homes" }).focus();
    await user.keyboard("{Enter}");
    expect(router.state.location.search).toBe("?filter=homes");
  });
});
