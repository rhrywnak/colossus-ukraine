import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { homeLoaded, renderAt } from "../test/renderAt.tsx";
import { NO_FIGURE } from "./CounterCard.tsx";

/** The links inside one of Home's sections, found by its heading. */
function sectionLinks(name: string): HTMLAnchorElement[] {
  return within(screen.getByRole("region", { name })).getAllByRole("link");
}

const HUMAN_COST = "The Human Cost — Toll, Abductions, Captivity & Lifelines";

/**
 * The eight counters as the sample data has them (plan, table 7.1, with the R2 fix): label,
 * what the card shows (figure, pill, source, date), and where it opens. `null`: no figure yet.
 */
const COUNTERS: [string, string[] | null, string][] = [
  ["Total civilians killed and injured", ["40,000", "Example Monitoring Office", "30 November 2026"], "/record"],
  ["Children killed and injured", ["2,000", "Example Ombudsman Office", "30 November 2026"], "/record?filter=children"],
  [
    "Children forcibly deported",
    ["10,000", "1,000 returned", "Example Children's Registry", "15 November 2026"],
    "/about#figure-children-deported",
  ],
  ["Elderly civilians killed and injured", null, "/about#figure-elderly"],
  ["Families who lost several members", null, "/about#figure-families"],
  ["Civilians living under occupation", ["1,000,000", "Example Statistics Office", "1 October 2026"], "/about#figure-occupation"],
  [
    "Prisoners of war and civilian detainees",
    ["10,000", "2,000 returned", "Example Ombudsman Office", "20 November 2026"],
    "/about#figure-captives",
  ],
  ["Civilian infrastructure hit", ["5,000", "Example Reconstruction Agency", "1 November 2026"], "/record"],
];

describe("Home: the Human Cost", () => {
  it("shows the eight counters in order, each with figure, source and date, or the note", async () => {
    renderAt("/");
    await homeLoaded();
    const cards = sectionLinks(HUMAN_COST);
    expect(cards).toHaveLength(8);
    cards.forEach((card, i) => {
      const [label, shows, href] = COUNTERS[i] ?? ["", null, ""];
      expect(card.textContent).toContain(label);
      // No card carries its own SAMPLE tag: the banner under the header covers the page.
      expect(card.textContent).not.toContain("SAMPLE");
      expect(card.getAttribute("href")).toBe(href);
      // The label says what is counted: no unit follows the figure.
      expect(card.textContent).not.toMatch(/\b(people|children|sites)\b/);
      if (shows === null) {
        expect(card.textContent).toContain(NO_FIGURE);
        expect(card.textContent).toContain("No source yet");
        expect(card.textContent).not.toMatch(/\d/);
      } else {
        for (const text of shows) expect(card.textContent).toContain(text);
        expect(card.textContent).not.toContain("No source yet");
        // The footnote: the source on one line, the date on the next, no separator dot.
        const [source, date] = shows.slice(-2);
        const lines = [...(card.lastElementChild?.children ?? [])].map((line) => line.textContent);
        expect(lines).toEqual([source, `${date ?? ""} →`]);
      }
      expect(card.textContent).not.toContain("·");
    });
  });

  it("opens the place that holds a counter's detail", async () => {
    const { router, user } = renderAt("/");
    await homeLoaded();
    await user.click(screen.getByRole("link", { name: /Children killed and injured/ }));
    expect(router.state.location.pathname).toBe("/record");
    expect(router.state.location.search).toBe("?filter=children");
  });
});

describe("Home: withheld now", () => {
  const WITHHELD = "Withheld now";

  it("lists each ongoing hold with its day count on a fixed today", async () => {
    renderAt("/");
    await homeLoaded();
    const rows = within(screen.getByRole("region", { name: WITHHELD })).getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual([
      "Sample air-defence packageHeld by Example Executive Office since 1 November 2024Held for 765 days",
      "Sample field-hospital equipmentHeld by Example Customs Authority since 10 June 2025Held for 544 days",
      "Sample power-grid repair partsHeld by Example Trade Ministry since 20 February 2026Held for 289 days",
      "Sample armoured ambulancesHeld by Example Defence Committee since 1 September 2026Held for 96 days",
    ]);
  });

  it("counts one day on the day after a hold began", async () => {
    renderAt("/", { today: "2024-11-02" });
    expect(await screen.findByText("Held for 1 day")).toBeTruthy();
  });

  it("shows the civilians killed in confirmed strikes since the longest current hold began", async () => {
    renderAt("/");
    await homeLoaded();
    const region = within(screen.getByRole("region", { name: WITHHELD }));
    const label = region.getByText("Civilians killed in the same period (from The Record)");
    const box = label.parentElement;
    expect(box?.textContent).toBe(
      "85Civilians killed in the same period (from The Record)Since 1 November 2024, when the longest current hold began.",
    );
    expect(region.getByRole("link", { name: "All withheld support" }).getAttribute("href")).toBe("/withheld");
  });
});

describe("Home: latest in the Record and latest statements", () => {
  it("shows the three newest two-source strikes, newest first, each opening its page", async () => {
    renderAt("/");
    await homeLoaded();
    const cards = sectionLinks("Latest in the Record");
    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/record/S-2026-1128-01",
      "/record/S-2026-1020-01",
      "/record/S-2026-0822-01",
      "/record",
    ]);
    expect(cards[0]?.textContent).toBe(
      "28 November 2026Sample Town D, Sample Region NorthPower20 killed · 50 injured",
    );
  });

  it("shows the three newest statements, quote first, each opening its speaker's page", async () => {
    renderAt("/");
    await homeLoaded();
    const cards = sectionLinks("Latest public statements");
    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/voices/minister-example-two",
      "/voices/senator-example-one",
      "/voices/example-writer-six",
      "/voices",
    ]);
    expect(cards.map((card) => card.textContent)).toEqual([
      "“The reports of strikes on homes cannot be trusted.”Minister Example Two, Official29 November 2026",
      "“Every new aid package only delays the inevitable.”Senator Example One, Legislator25 November 2026",
      "“The invasion was a defensive operation.”Example Writer Six, Commentator18 November 2026",
      "All public voices →",
    ]);
  });
});

describe("sample data on Home", () => {
  it("is announced once, by the banner under the header, not by a tag on each card", async () => {
    renderAt("/");
    await homeLoaded();
    const banner = screen.getByRole("region", { name: "Sample data" });
    expect(banner.textContent).toContain("Nothing in them is real.");
    const main = screen.getByRole("main");
    expect(within(main).queryAllByText("SAMPLE")).toEqual([]);
  });
});

describe("the footer", () => {
  it.each(["/", "/about"])("says the date the data is as of on %s", async (path) => {
    renderAt(path);
    const line = await screen.findByText(/^Data as of/);
    expect(line.textContent).toBe("Data as of 1 December 2026 SAMPLE");
  });
});
