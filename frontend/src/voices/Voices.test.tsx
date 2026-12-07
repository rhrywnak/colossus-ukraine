import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { pageHeading, renderAt } from "../test/renderAt.tsx";

type Group = "Filter by role" | "Filter by country" | "Filter by statement category";

/** Every person in the sample data, by newest statement first. */
const ALL = [
  "minister-example-two",
  "senator-example-one",
  "example-writer-six",
  "example-advocate-four",
  "representative-example-five",
  "example-host-three",
  "dr-placeholder-analyst",
  "professor-sample-one",
];

/** The person cards on screen, by the slug each opens. */
function cardSlugs(): string[] {
  return within(screen.getByRole("main"))
    .queryAllByRole("link")
    .map((link) => link.getAttribute("href") ?? "")
    .filter((href) => href.startsWith("/voices/"))
    .map((href) => href.slice("/voices/".length));
}

function pills(group: Group) {
  return within(screen.getByRole("group", { name: group }));
}

function current(group: Group): string[] {
  return pills(group)
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "true")
    .map((link) => link.textContent);
}

async function listed(): Promise<string> {
  return (await screen.findByRole("status")).textContent;
}

describe("Public Voices", () => {
  it("shows its heading, line, note and every person, newest statement first", async () => {
    renderAt("/voices");
    expect(await listed()).toBe("Showing 8 people");
    expect(pageHeading()).toBe("Public Voices");
    expect(
      screen.getByText("Public figures who call for Ukraine's surrender or repeat Kremlin claims, in their own words."),
    ).toBeTruthy();
    expect(within(screen.getByRole("main")).getByRole("link", { name: "How we check facts" }).getAttribute("href")).toBe("/about#checks");
    expect(cardSlugs()).toEqual(ALL);
    expect(document.title).toBe("Public Voices — The Living Ledger");
  });

  it("offers All plus each role and country in use, and All plus the seven categories", async () => {
    renderAt("/voices");
    await listed();
    const labels = (group: Group) => pills(group).getAllByRole("link").map((link) => link.textContent);
    expect(labels("Filter by role")).toEqual([
      "All roles",
      "Official",
      "Legislator",
      "Academic",
      "Analyst",
      "Commentator",
      "Advocate",
    ]);
    expect(labels("Filter by country")).toEqual(["All countries", "Example Country A", "Example Country B", "Example Country C"]);
    expect(labels("Filter by statement category")).toEqual([
      "All statements",
      "Calls for Ukraine to give up land",
      "Calls to stop or slow aid",
      "Repeats a Kremlin claim",
      "Blames Ukraine or the West for the war",
      "Denies or excuses attacks on civilians",
      "Calls Ukraine not a real nation",
      "Other",
    ]);
    expect(current("Filter by role")).toEqual(["All roles"]);
  });

});

describe("Public Voices' cards", () => {
  it("shows each card's initials, name, role and country, newest quote and count", async () => {
    renderAt("/voices");
    await listed();
    const card = screen.getByRole("link", { name: /^Senator Example One/ });
    expect(card.getAttribute("href")).toBe("/voices/senator-example-one");
    const inCard = within(card);
    expect(inCard.getByText("Legislator · Example Country A")).toBeTruthy();
    expect(inCard.getByText("“Every new aid package only delays the inevitable.”")).toBeTruthy();
    expect(inCard.getByText("3 statements")).toBeTruthy();
    // Three rows, shared with the cards beside it: who, the quote, the count (last).
    expect([...card.children].map((row) => row.textContent)).toEqual([
      "SOSenator Example OneLegislator · Example Country A",
      "“Every new aid package only delays the inevitable.”",
      "3 statements",
    ]);
  });
});

describe("Public Voices' filters", () => {
  it.each([
    ["?role=legislator", ["senator-example-one", "representative-example-five"]],
    ["?country=Example+Country+B", ["example-advocate-four", "professor-sample-one"]],
    ["?category=not-a-nation", ["example-host-three", "professor-sample-one"]],
    ["?role=commentator&category=denies-attacks", ["example-writer-six", "example-host-three"]],
    ["?role=nobody&country=Nowhere&category=castle", ALL],
  ])("%s opens straight from its URL with the same list", async (search, slugs) => {
    renderAt(`/voices${search}`);
    await listed();
    expect(cardSlugs()).toEqual(slugs);
  });

  it("reads unknown values as All", async () => {
    renderAt("/voices?role=nobody&country=Nowhere&category=castle");
    await listed();
    expect(current("Filter by role")).toEqual(["All roles"]);
    expect(current("Filter by country")).toEqual(["All countries"]);
    expect(current("Filter by statement category")).toEqual(["All statements"]);
  });

  it("quotes the statement in the chosen category", async () => {
    renderAt("/voices?category=denies-attacks");
    await listed();
    const host = screen.getByRole("link", { name: /Example Host Three/ });
    expect(within(host).getByText("“Those strikes hit military targets, whatever the pictures show.”")).toBeTruthy();
    expect(within(host).getByText("4 statements")).toBeTruthy();
  });

});

describe("Public Voices' filters, clicked", () => {
  it("combines the three rows in the URL as the reader clicks", async () => {
    const { router, user } = renderAt("/voices");
    await listed();
    await user.click(pills("Filter by role").getByRole("link", { name: "Commentator" }));
    expect(router.state.location.search).toBe("?role=commentator");
    expect(await listed()).toBe("Showing 2 people");
    await user.click(pills("Filter by country").getByRole("link", { name: "Example Country C" }));
    expect(router.state.location.search).toBe("?role=commentator&country=Example+Country+C");
    await user.click(pills("Filter by statement category").getByRole("link", { name: "Calls Ukraine not a real nation" }));
    expect(router.state.location.search).toBe("?role=commentator&country=Example+Country+C&category=not-a-nation");
    expect(current("Filter by role")).toEqual(["Commentator"]);
    expect(current("Filter by country")).toEqual(["Example Country C"]);
    expect(current("Filter by statement category")).toEqual(["Calls Ukraine not a real nation"]);
    expect(await listed()).toBe("Showing 0 people");
    await user.click(pills("Filter by role").getByRole("link", { name: "All roles" }));
    expect(router.state.location.search).toBe("?country=Example+Country+C&category=not-a-nation");
  });

  it("says when no one matches, with a link that clears the filters", async () => {
    const { router, user } = renderAt("/voices?role=official&category=not-a-nation");
    expect(await listed()).toBe("Showing 0 people");
    expect(screen.getByText(/^No one matches these filters\./)).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Show all people" }));
    expect(router.state.location.pathname).toBe("/voices");
    expect(router.state.location.search).toBe("");
    expect(await listed()).toBe("Showing 8 people");
  });

  it("returns from a person page to the list the reader came from", async () => {
    const { router, user } = renderAt("/voices?country=Example+Country+C");
    await listed();
    await user.click(screen.getByRole("link", { name: /Minister Example Two/ }));
    await user.click(await screen.findByRole("link", { name: "Back to Public Voices" }));
    expect(router.state.location.pathname).toBe("/voices");
    expect(router.state.location.search).toBe("?country=Example+Country+C");
    await listed();
    expect(cardSlugs()).toEqual(["minister-example-two", "example-writer-six"]);
  });
});
