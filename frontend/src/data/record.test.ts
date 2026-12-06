import { describe, expect, it } from "vitest";

import { strike } from "../test/records.ts";
import {
  backToRecord,
  includingChildren,
  matches,
  readRecordQuery,
  recordList,
  recordSearch,
  showing,
  strikeYears,
} from "./record.ts";
import type { StrikeFilter } from "./types.ts";

const CHILDREN: StrikeFilter = { key: "children", label: "Children", categories: [], children: true };
const CARE: StrikeFilter = {
  key: "hospitals-schools",
  label: "Hospitals and schools",
  categories: ["hospital", "school"],
  children: false,
};
const FILTERS = [CHILDREN, CARE];

const school = strike({ id: "S-2025-0405-01", date: "2025-04-05", category: { key: "school", label: "School" } });
const homesWithChild = strike({ id: "S-2024-0215-01", date: "2024-02-15", children: 1 });
const homes = strike({ id: "S-2026-0822-01", date: "2026-08-22" });
const STRIKES = [school, homesWithChild, homes];

describe("matches", () => {
  it("covers a strike in one of the filter's categories", () => {
    expect(matches(school, CARE)).toBe(true);
    expect(matches(homes, CARE)).toBe(false);
  });

  it("covers, for Children, exactly the strikes in which children were killed or injured", () => {
    expect(matches(homesWithChild, CHILDREN)).toBe(true);
    expect(matches(homes, CHILDREN)).toBe(false);
  });
});

describe("strikeYears", () => {
  it("lists each year with a strike once, newest first", () => {
    expect(strikeYears([...STRIKES, homes])).toEqual(["2026", "2025", "2024"]);
  });
});

describe("readRecordQuery", () => {
  const read = (search: string) => readRecordQuery(new URLSearchParams(search), FILTERS, ["2026", "2025"]);

  it("reads a known filter and year", () => {
    expect(read("?filter=children&year=2025")).toEqual({ filter: CHILDREN, year: "2025" });
  });

  it.each(["", "?filter=nope", "?year=1999", "?year=abc", "?filter=&year="])(
    "reads %o as All and All years, without an error",
    (search) => {
      expect(read(search)).toEqual({ filter: null, year: null });
    },
  );
});

describe("recordSearch", () => {
  it.each([
    [null, null, ""],
    ["children", null, "?filter=children"],
    [null, "2025", "?year=2025"],
    ["children", "2025", "?filter=children&year=2025"],
  ])("writes %s and %s as %o", (filter, year, search) => {
    expect(recordSearch(filter, year)).toBe(search);
  });

  it("reads back what it writes", () => {
    const params = new URLSearchParams(recordSearch("hospitals-schools", "2026"));
    expect(readRecordQuery(params, FILTERS, ["2026"])).toEqual({ filter: CARE, year: "2026" });
  });
});

describe("recordList", () => {
  it("is every strike, newest first, with no choice made", () => {
    expect(recordList(STRIKES, { filter: null, year: null }).map((s) => s.id)).toEqual([
      "S-2026-0822-01",
      "S-2025-0405-01",
      "S-2024-0215-01",
    ]);
  });

  it("narrows by filter and year together", () => {
    expect(recordList(STRIKES, { filter: CARE, year: "2025" })).toEqual([school]);
    expect(recordList(STRIKES, { filter: CARE, year: "2024" })).toEqual([]);
  });
});

describe("backToRecord", () => {
  it("returns to the list with the filter the reader came from", () => {
    expect(backToRecord({ search: "?filter=children" })).toBe("/record?filter=children");
  });

  it.each([null, undefined, "?filter=children", {}, { search: 3 }, { search: "" }, { search: "//elsewhere" }])(
    "goes to the whole Record for %o",
    (state) => {
      expect(backToRecord(state)).toBe("/record");
    },
  );
});

describe("the Record's words", () => {
  it("counts strikes in the singular and plural", () => {
    expect(showing(12)).toBe("Showing 12 strikes");
    expect(showing(1)).toBe("Showing 1 strike");
    expect(showing(0)).toBe("Showing 0 strikes");
  });

  it("names the children among the killed and injured, and nothing when none", () => {
    expect(includingChildren(5)).toBe(", including 5 children");
    expect(includingChildren(1)).toBe(", including 1 child");
    expect(includingChildren(0)).toBe("");
  });
});
