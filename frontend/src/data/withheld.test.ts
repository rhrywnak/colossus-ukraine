import { afterEach, describe, expect, it, vi } from "vitest";

import { hold, source, strike } from "../test/records.ts";
import { listHolds, listStrikes } from "./data.ts";
import { ongoing } from "./select.ts";
import {
  hasBegun,
  heldDays,
  heldFor,
  heldUntil,
  released,
  strikesDuring,
  warnNotBegun,
  withheldCount,
} from "./withheld.ts";

const TODAY = "2026-12-06";

describe("heldFor", () => {
  it("says the day count in words, with a thousands comma", () => {
    expect(heldFor(0)).toBe("Held since today");
    expect(heldFor(1)).toBe("Held for 1 day");
    expect(heldFor(765)).toBe("Held for 765 days");
    expect(heldFor(1000)).toBe("Held for 1,000 days");
  });
});

describe("heldDays", () => {
  it("counts an ongoing hold up to today, so it grows by one each day", () => {
    const ongoing = hold({ id: "H-1", heldSince: "2024-11-01" });
    expect(heldDays(ongoing, "2026-12-06")).toBe(765);
    expect(heldDays(ongoing, "2026-12-07")).toBe(766);
    expect(heldUntil(ongoing, TODAY)).toBe(TODAY);
  });

  it("stops a released hold at its release date, whatever today is", () => {
    const done = hold({ id: "H-1", heldSince: "2024-03-15", releasedOn: "2024-09-01" });
    expect(heldDays(done, "2026-12-06")).toBe(170);
    expect(heldDays(done, "2030-01-01")).toBe(170);
    expect(heldUntil(done, TODAY)).toBe("2024-09-01");
  });
});

describe("released", () => {
  it("keeps only released holds that had begun, the latest release first", () => {
    const holds = [
      hold({ id: "H-1", heldSince: "2024-01-01", releasedOn: "2024-05-01" }),
      hold({ id: "H-2", heldSince: "2024-01-01" }),
      hold({ id: "H-3", heldSince: "2024-01-01", releasedOn: "2025-05-01" }),
      hold({ id: "H-4", heldSince: "2027-01-01", releasedOn: "2027-02-01" }),
    ];
    expect(released(holds, TODAY).map((h) => h.id)).toEqual(["H-3", "H-1"]);
  });
});

describe("a release dated after today", () => {
  it("keeps the hold ongoing, counting to today, until the release day comes", () => {
    const announced = hold({ id: "H-1", heldSince: "2026-11-06", releasedOn: "2027-01-15" });
    expect(released([announced], TODAY)).toEqual([]);
    expect(ongoing([announced], TODAY).map((h) => h.id)).toEqual(["H-1"]);
    expect(heldDays(announced, TODAY)).toBe(30);
    expect(heldUntil(announced, TODAY)).toBe(TODAY);
    expect(released([announced], "2027-01-15").map((h) => h.id)).toEqual(["H-1"]);
    expect(heldDays(announced, "2027-02-01")).toBe(70);
  });
});

describe("withheldCount", () => {
  it("names both counts, zero included", () => {
    expect(withheldCount(4, 1)).toBe("4 ongoing · 1 released");
    expect(withheldCount(0, 0)).toBe("0 ongoing · 0 released");
  });
});

describe("a hold dated after today", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("has not begun, and is logged by its id", () => {
    const later = hold({ id: "H-9", heldSince: "2027-01-01" });
    expect(hasBegun(later, TODAY)).toBe(false);
    expect(hasBegun(hold({ id: "H-1", heldSince: TODAY }), TODAY)).toBe(true);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    warnNotBegun([later, hold({ id: "H-1", heldSince: "2025-01-01" })], TODAY);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain("H-9");
  });
});

describe("strikesDuring", () => {
  it("keeps the sample's two-source strikes inside each hold's span, oldest first", async () => {
    const [holds, strikes] = await Promise.all([listHolds(), listStrikes()]);
    const ids = (id: string) => {
      const found = holds.find((h) => h.id === id);
      if (found === undefined) throw new Error(`no ${id}`);
      return strikesDuring(found, strikes, TODAY).map((s) => s.strike.id);
    };
    // S-2026-1130-01 falls inside every ongoing span but has one source; S-2026-0822-01 is before H-05.
    expect(ids("H-05")).toEqual(["S-2026-1020-01", "S-2026-1128-01"]);
    expect(ids("H-04")).toEqual(["S-2026-0822-01", "S-2026-1020-01", "S-2026-1128-01"]);
    expect(ids("H-01")).toEqual(["S-2024-0610-01"]);
  });

  it("includes both end days and places each strike along the span", () => {
    const h = hold({ id: "H-1", heldSince: "2026-01-01", releasedOn: "2026-01-11" });
    const strikes = [
      strike({ id: "S-3", date: "2026-01-11" }),
      strike({ id: "S-1", date: "2026-01-01" }),
      strike({ id: "S-2", date: "2026-01-06" }),
      strike({ id: "S-0", date: "2025-12-31" }),
      strike({ id: "S-4", date: "2026-01-12" }),
      strike({ id: "S-5", date: "2026-01-05", sources: [source("Example News")] }),
    ];
    expect(strikesDuring(h, strikes, TODAY).map(({ strike: s, at }) => [s.id, at])).toEqual([
      ["S-1", 0],
      ["S-2", 0.5],
      ["S-3", 1],
    ]);
  });

  it("puts every strike at the start of a one-day span", () => {
    const h = hold({ id: "H-1", heldSince: TODAY });
    expect(strikesDuring(h, [strike({ id: "S-1", date: TODAY })], TODAY)).toEqual([
      { strike: strike({ id: "S-1", date: TODAY }), at: 0 },
    ]);
  });
});
