import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { listClaims } from "../data/data.ts";
import { formatDate } from "../data/time.ts";
import { renderAt } from "../test/renderAt.tsx";
import { STORY_NOTE } from "./Story.tsx";

/** The claims on screen, in order, once loaded. */
async function claimItems(): Promise<HTMLElement[]> {
  const list = await screen.findByRole("list", { name: "Claims, oldest first" });
  return within(list)
    .getAllByRole("listitem")
    .filter((item) => item.parentElement === list);
}

/** Records which elements `scrollIntoView` is called on. */
function spyScroll(): Element[] {
  const scrolled: Element[] = [];
  vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (this: Element) {
    scrolled.push(this);
  });
  return scrolled;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the Changing Story", () => {
  it("has its heading, line, note and tab title", async () => {
    renderAt("/story");
    expect(screen.getByRole("heading", { level: 1, name: "The Changing Story" })).toBeTruthy();
    expect(
      screen.getByText("How the Kremlin's reasons for the war have changed, in its own words."),
    ).toBeTruthy();
    expect(screen.getByText(STORY_NOTE, { exact: false })).toBeTruthy();
    const main = within(screen.getByRole("main"));
    expect(main.getByRole("link", { name: "How we check facts" }).getAttribute("href")).toBe("/about#checks");
    await claimItems();
    await waitFor(() => {
      expect(document.title).toBe("The Changing Story — The Living Ledger");
    });
  });

  it("shows the claims oldest first", async () => {
    renderAt("/story");
    const items = await claimItems();
    expect(items.map((item) => item.id)).toEqual([
      "c-01",
      "c-02",
      "c-03",
      "c-04",
      "c-05",
      "c-06",
      "c-07",
      "c-08",
      "c-09",
      "c-10",
    ]);
    const dates = items.map((item) => item.querySelector("p")?.textContent);
    expect(dates.at(0)).toBe("4 March 2014");
    expect(dates.at(-1)).toBe("10 February 2026");
    const sorted = (await listClaims())
      .map((c) => c.date)
      .sort()
      .map(formatDate);
    expect(dates).toEqual(sorted);
  });
});

describe("a claim on the Changing Story", () => {
  it("shows each claim's maker, sentence, quote, sources and what the record shows", async () => {
    renderAt("/story");
    const claims = await listClaims();
    for (const item of await claimItems()) {
      const claim = claims.find((c) => c.id === item.id);
      if (claim === undefined) throw new Error(`no claim ${item.id}`);
      const entry = within(item);
      const of = `claim ${claim.id} of ${formatDate(claim.date)}`;
      // The maker's line; the same name is also their source's outlet, a link.
      expect(entry.getAllByText(claim.by).some((element) => element.tagName === "P")).toBe(true);
      expect(entry.getByRole("heading", { level: 2 }).textContent).toBe(claim.claim);
      if (claim.quote === undefined) expect(item.querySelector("blockquote")).toBeNull();
      else expect(entry.getByText(`“${claim.quote}”`)).toBeTruthy();
      for (const source of claim.sources) {
        expect(entry.getByRole("link", { name: `${source.outlet}, source of ${of}` }).getAttribute("href")).toBe(
          source.url,
        );
      }
      expect(entry.getByRole("heading", { level: 3, name: "What the record shows" })).toBeTruthy();
      expect(entry.getByText(claim.recordShows)).toBeTruthy();
      for (const source of claim.recordSources) {
        const name = `${source.outlet}, source of what the record shows on ${of}`;
        expect(entry.getByRole("link", { name }).getAttribute("href")).toBe(source.url);
      }
      const own = entry.getByRole("link", { name: `Link to this claim: ${claim.claim}` });
      expect(own.getAttribute("href")).toBe(`/story#${claim.id}`);
    }
  });

  it("lists who repeated a claim, linking to their pages, and leaves the line out when no one did", async () => {
    renderAt("/story");
    const items = await claimItems();
    const byId = (id: string) => within(items.find((item) => item.id === id) ?? document.body);
    const c03 = byId("c-03").getByRole("list", { name: "Repeated by" });
    expect(within(c03).getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Professor Sample One", "/voices/professor-sample-one"],
      ["Example Host Three", "/voices/example-host-three"],
    ]);
    expect(byId("c-01").queryByText("Repeated by")).toBeNull();
  });
});

describe("a claim's own address", () => {
  it("/story#c-07 brings c-07 into view and puts focus on it once the claims are shown", async () => {
    const scrolled = spyScroll();
    renderAt("/story#c-07");
    await claimItems();
    await waitFor(() => {
      expect(scrolled.map((element) => element.id)).toEqual(["c-07"]);
    });
    expect(document.activeElement?.id).toBe("c-07");
  });

  it("'Link to this claim' moves the address to the claim and brings it into view", async () => {
    const scrolled = spyScroll();
    const { router, user } = renderAt("/story");
    await claimItems();
    await user.click(screen.getByRole("link", { name: /^Link to this claim: The war is a defensive/ }));
    expect(router.state.location.hash).toBe("#c-07");
    await waitFor(() => {
      expect(scrolled.map((element) => element.id)).toEqual(["c-07"]);
    });
  });

  it("an echo link on a person page lands on its claim", async () => {
    const scrolled = spyScroll();
    const { router, user } = renderAt("/voices/dr-placeholder-analyst");
    const link = await screen.findByRole("link", { name: "The war is a defensive answer to the alliance's expansion." });
    await user.click(link);
    expect(router.state.location.pathname).toBe("/story");
    await waitFor(() => {
      expect(scrolled.map((element) => element.id)).toContain("c-07");
    });
  });

  it.each(["/story#c-99", "/story#content", "/story#%E0"])("%s names no claim and scrolls nothing", async (path) => {
    const scrolled = spyScroll();
    renderAt(path);
    await claimItems();
    expect(scrolled).toEqual([]);
  });
});

describe("a sources line on the Changing Story (R7 carry-over 1)", () => {
  it("keeps each outlet with its own archived copy, one pair per item, the separator hidden", async () => {
    renderAt("/story");
    const items = await claimItems();
    const c07 = within(items.find((item) => item.id === "c-07") ?? document.body);
    const list = c07.getAllByRole("list").find((l) => l.getAttribute("aria-labelledby") === "c-07-record-sources");
    if (list === undefined) throw new Error("no record sources on c-07");
    const pairs = within(list).getAllByRole("listitem");
    expect(pairs).toHaveLength(2);
    const claims = await listClaims();
    const sources = claims.find((claim) => claim.id === "c-07")?.recordSources ?? [];
    pairs.forEach((pair, index) => {
      const source = sources[index];
      if (source === undefined) throw new Error("missing source");
      const links = within(pair).getAllByRole("link");
      expect(links.map((link) => link.getAttribute("href"))).toEqual([source.url, source.archiveUrl]);
      expect(links[1]?.getAttribute("aria-label")).toContain(`Archived copy of the ${source.outlet} source`);
    });
    // The "·" is between pairs only, and screen readers skip it.
    const dots = [...list.querySelectorAll("[aria-hidden='true']")].map((dot) => dot.textContent);
    expect(dots).toEqual(["·"]);
    expect(pairs[0]?.textContent).toContain("·");
    expect(pairs[1]?.textContent).not.toContain("·");
  });

  it("gives every source link on the page its own name", async () => {
    renderAt("/story");
    await claimItems();
    const names = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("aria-label") ?? "")
      .filter((name) => name.includes(" source of "));
    expect(names.length).toBeGreaterThan(30);
    expect(new Set(names).size).toBe(names.length);
  });
});
