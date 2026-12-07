import { describe, expect, it } from "vitest";

import { backTo, searchFrom } from "./back.ts";
import { listStatements, listVoiceFilters, listVoices } from "./data.ts";
import {
  countriesInUse,
  initials,
  people,
  readVoicesQuery,
  rolesInUse,
  showingPeople,
  statementCount,
  voicesList,
  voicesSearch,
  type VoicesQuery,
} from "./voices.ts";

const [voices, statements, { roles, categories }] = await Promise.all([
  listVoices(),
  listStatements(),
  listVoiceFilters(),
]);
const LISTED = people(voices, statements);
const ALL: VoicesQuery = { role: null, country: null, category: null };

function role(key: string) {
  return roles.find((r) => r.key === key) ?? null;
}
function category(key: string) {
  return categories.find((c) => c.key === key) ?? null;
}
function names(query: VoicesQuery): string[] {
  return voicesList(LISTED, query).map((card) => card.voice.name);
}

describe("people", () => {
  it("lists every voice with statements, each with their statements newest first", () => {
    expect(LISTED).toHaveLength(8);
    const host = LISTED.find((person) => person.voice.slug === "example-host-three");
    expect(host?.statements.map((s) => s.id)).toEqual(["ST-14", "ST-13", "ST-12", "ST-11"]);
  });

  it("leaves out a voice with no statements", () => {
    expect(people(voices, statements.filter((s) => s.voice.slug !== "example-writer-six"))).toHaveLength(7);
  });
});

describe("the pills' choices", () => {
  it("offers the roles in use in the data's order, and the countries A to Z", () => {
    expect(rolesInUse(LISTED, roles).map((r) => r.label)).toEqual([
      "Official",
      "Legislator",
      "Academic",
      "Analyst",
      "Commentator",
      "Advocate",
    ]);
    const legislators = LISTED.filter((person) => person.voice.role.key === "legislator");
    expect(rolesInUse(legislators, roles).map((r) => r.label)).toEqual(["Legislator"]);
    expect(countriesInUse(LISTED)).toEqual(["Example Country A", "Example Country B", "Example Country C"]);
  });
});

describe("readVoicesQuery and voicesSearch", () => {
  const countries = countriesInUse(LISTED);
  const read = (search: string) => readVoicesQuery(new URLSearchParams(search), roles, countries, categories);

  it("reads each choice from the URL", () => {
    expect(read("?role=legislator&country=Example+Country+B&category=stop-aid")).toEqual({
      role: role("legislator"),
      country: "Example Country B",
      category: category("stop-aid"),
    });
  });

  it.each(["", "?role=king", "?country=Nowhere", "?category=castle", "?role=&country=&category="])(
    "reads %o as All",
    (search) => {
      expect(read(search)).toEqual(ALL);
    },
  );

  it("writes a choice back as the same URL, and All as no search at all", () => {
    expect(voicesSearch(null, null, null)).toBe("");
    const search = voicesSearch("legislator", "Example Country A", "stop-aid");
    expect(search).toBe("?role=legislator&country=Example+Country+A&category=stop-aid");
    expect(read(search)).toEqual({ role: role("legislator"), country: "Example Country A", category: category("stop-aid") });
  });
});

describe("voicesList", () => {
  it("orders the cards by the newest quoted statement, latest first", () => {
    expect(names(ALL)).toEqual([
      "Minister Example Two",
      "Senator Example One",
      "Example Writer Six",
      "Example Advocate Four",
      "Representative Example Five",
      "Example Host Three",
      "Dr. Placeholder Analyst",
      "Professor Sample One",
    ]);
  });

  it("narrows by role, by country, by category, and by all three together", () => {
    expect(names({ ...ALL, role: role("legislator") })).toEqual(["Senator Example One", "Representative Example Five"]);
    expect(names({ ...ALL, country: "Example Country B" })).toEqual(["Example Advocate Four", "Professor Sample One"]);
    expect(names({ ...ALL, category: category("not-a-nation") })).toEqual(["Example Host Three", "Professor Sample One"]);
    expect(names({ role: role("commentator"), country: "Example Country C", category: category("denies-attacks") })).toEqual([
      "Example Writer Six",
    ]);
    expect(names({ ...ALL, role: role("official"), category: category("not-a-nation") })).toEqual([]);
  });

  it("quotes the newest statement in the chosen category, and counts all of them", () => {
    const [host] = voicesList(LISTED, { ...ALL, category: category("denies-attacks"), role: role("commentator") }).filter(
      (card) => card.voice.slug === "example-host-three",
    );
    expect(host?.quote.id).toBe("ST-11");
    expect(host?.count).toBe(4);
  });

  it("puts people quoted on the same day in name order", () => {
    const sameDay = statements.map((s) => ({ ...s, date: "2026-01-01" }));
    expect(voicesList(people(voices, sameDay), ALL).at(0)?.voice.name).toBe("Dr. Placeholder Analyst");
  });
});

describe("initials", () => {
  it.each([
    ["Senator Example One", "SO"],
    ["Dr. Placeholder Analyst", "DA"],
    ["Example Host Three", "ET"],
    ["Plato", "P"],
    ["  émile   zola ", "ÉZ"],
    ["", ""],
  ])("%o → %o", (name, letters) => {
    expect(initials(name)).toBe(letters);
  });
});

describe("Public Voices' words", () => {
  it("counts people and statements in the singular and plural", () => {
    expect(showingPeople(8)).toBe("Showing 8 people");
    expect(showingPeople(1)).toBe("Showing 1 person");
    expect(showingPeople(0)).toBe("Showing 0 people");
    expect(statementCount(3)).toBe("3 statements");
    expect(statementCount(1)).toBe("1 statement");
  });
});

describe("back links", () => {
  it("return to the list with the search the reader came from", () => {
    expect(searchFrom({ search: "?role=legislator" })).toBe("?role=legislator");
    expect(backTo("/voices", { search: "?country=Example+Country+C" })).toBe("/voices?country=Example+Country+C");
  });

  it.each([null, undefined, "?role=legislator", {}, { search: 3 }, { search: "" }, { search: "//elsewhere" }])(
    "go to the whole list for %o",
    (state) => {
      expect(backTo("/voices", state)).toBe("/voices");
    },
  );
});
