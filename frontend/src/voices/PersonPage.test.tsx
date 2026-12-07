import { cleanup, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { listStatements, listVoices } from "../data/data.ts";
import { newest } from "../data/select.ts";
import { formatDate } from "../data/time.ts";
import { pageHeading, renderAt } from "../test/renderAt.tsx";

const BANNER = /Every record on this site \(names, places, sources and numbers\) is invented for design\. Nothing in them is real\./;

/** The statement cards on screen. */
async function statementCards(): Promise<HTMLElement[]> {
  const heading = await screen.findByRole("heading", { level: 2, name: "Statements" });
  const section = heading.closest("section");
  if (section === null) throw new Error("the Statements heading has no section");
  return within(section).getAllByRole("listitem");
}

describe("a person page", () => {
  it("opens straight from its URL with the person's facts and tab title", async () => {
    renderAt("/voices/example-host-three");
    await screen.findByRole("heading", { level: 1, name: "Example Host Three" });
    const facts = [...document.querySelectorAll("dt")].map((dt) => `${dt.textContent}: ${dt.nextSibling?.textContent ?? ""}`);
    expect(facts).toEqual(["Role: Commentator", "Country: Example Country A", "Organisation: Example Broadcast Network"]);
    expect(screen.getByText("A sample commentator invented for design.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Report it" }).getAttribute("href")).toBe("/about#report");
    await waitFor(() => {
      expect(document.title).toBe("Example Host Three — The Living Ledger");
    });
  });

  it("lists Example Host Three's four statements, newest first", async () => {
    renderAt("/voices/example-host-three");
    const dates = (await statementCards()).map((card) => card.firstElementChild?.textContent);
    expect(dates).toEqual(["8 July 2026", "2 November 2025", "17 May 2025", "5 December 2024"]);
  });

});

describe("a person page's statements and reply", () => {
  it("shows every statement of every person with its date, quote, where, category and both links", async () => {
    const statements = await listStatements();
    for (const voice of await listVoices()) {
      renderAt(`/voices/${voice.slug}`);
      const own = statements.filter((s) => s.voice.slug === voice.slug);
      const cards = await statementCards();
      expect(cards).toHaveLength(own.length);
      newest(own, own.length).forEach((statement, i) => {
        const card = within(cards[i] ?? document.body);
        const said = `${statement.where}, ${formatDate(statement.date)}`;
        expect(card.getByText(formatDate(statement.date))).toBeTruthy();
        expect(card.getByText(`“${statement.quote}”`)).toBeTruthy();
        expect(card.getByText(`Said in ${statement.where}`)).toBeTruthy();
        expect(card.getByText(statement.category.label)).toBeTruthy();
        expect(card.getByRole("link", { name: `Read the source, ${said}` }).getAttribute("href")).toBe(statement.url);
        expect(card.getByRole("link", { name: `Archived copy, ${said}` }).getAttribute("href")).toBe(statement.archiveUrl);
      });
      cleanup();
    }
  });

  it("shows the reply where there is one, and says when there is none", async () => {
    renderAt("/voices/minister-example-two");
    const box = within((await screen.findByRole("heading", { name: "Right of reply" })).closest("section") ?? document.body);
    expect(
      box.getByText("“Sample reply: my remarks were about the terms of a ceasefire, and I stand by them.”"),
    ).toBeTruthy();
    cleanup();
    renderAt("/voices/example-host-three");
    const none = within((await screen.findByRole("heading", { name: "Right of reply" })).closest("section") ?? document.body);
    expect(none.getByText("No reply received.")).toBeTruthy();
  });

});

describe("a person page's 'Echoes the claim' lines", () => {
  it("shows the line under the tag of each linked statement, with the claim as a link to its place on /story", async () => {
    renderAt("/voices/professor-sample-one");
    const cards = await statementCards();
    const echoes = cards.map((card) => {
      const line = within(card).queryByText("Echoes the claim:")?.parentElement;
      const link = line ? within(line).getByRole("link") : null;
      return link === null ? null : [link.textContent, link.getAttribute("href")];
    });
    // Newest first: 21 March 2026 (no claim), 14 September 2025, 8 May 2024.
    expect(echoes).toEqual([
      null,
      ["The government of Ukraine is not legitimate.", "/story#c-09"],
      ["Ukraine is not a real nation but part of one people.", "/story#c-03"],
    ]);
    // The line comes after the category tag.
    const second = cards[1];
    const tag = second ? within(second).getByText("Repeats a Kremlin claim") : null;
    const line = second ? within(second).getByText("Echoes the claim:") : null;
    expect(tag && line && tag.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows no line on a person none of whose statements is linked", async () => {
    renderAt("/voices/senator-example-one");
    await statementCards();
    expect(screen.queryByText("Echoes the claim:")).toBeNull();
  });
});

describe("a person page's links and frame", () => {
  it("goes back to the whole list when the reader came from elsewhere", async () => {
    const { router, user } = renderAt("/voices/senator-example-one");
    await user.click(await screen.findByRole("link", { name: "Back to Public Voices" }));
    expect(router.state.location.pathname).toBe("/voices");
    expect(router.state.location.search).toBe("");
  });

  it("shows the not-found page, without the sample banner, for an unknown slug", async () => {
    renderAt("/voices/nobody");
    await screen.findByRole("heading", { level: 1, name: "Page not found" });
    expect(pageHeading()).toBe("Page not found");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    // The page tells the frame in an effect, just after its heading is on screen.
    await waitFor(() => {
      expect(screen.queryByText(BANNER)).toBeNull();
    });
  });

  it("shows the sample banner on a person's page", async () => {
    renderAt("/voices/senator-example-one");
    await screen.findByRole("heading", { level: 1, name: "Senator Example One" });
    expect(screen.getByText(BANNER)).toBeTruthy();
  });
});
