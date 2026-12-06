import { describe, expect, it } from "vitest";

import { hold, source, strike } from "../test/records.ts";
import { confirmed, killedSince, newest, ongoing, samePeriod } from "./select.ts";

describe("confirmed", () => {
  it("needs sources from two different outlets", () => {
    expect(confirmed(strike({ id: "S-1", date: "2026-01-01" }))).toBe(true);
    expect(confirmed(strike({ id: "S-1", date: "2026-01-01", sources: [source("Example News")] }))).toBe(false);
    const sameOutlet = [source("Example News"), source("Example News")];
    expect(confirmed(strike({ id: "S-1", date: "2026-01-01", sources: sameOutlet }))).toBe(false);
  });
});

describe("newest", () => {
  it("takes the latest dates first, and the higher id first on the same date", () => {
    const items = [
      { id: "A-1", date: "2025-01-01" },
      { id: "A-2", date: "2026-05-01" },
      { id: "A-3", date: "2026-05-01" },
      { id: "A-4", date: "2024-01-01" },
    ];
    expect(newest(items, 3).map((item) => item.id)).toEqual(["A-3", "A-2", "A-1"]);
  });

  it("reads ids by their numbers, so ST-100 is newer than ST-99 on the same date", () => {
    const items = [
      { id: "ST-99", date: "2026-05-01" },
      { id: "ST-100", date: "2026-05-01" },
    ];
    expect(newest(items, 1).map((item) => item.id)).toEqual(["ST-100"]);
  });
});

describe("ongoing", () => {
  it("leaves out released holds and holds dated after today, and lists the longest-held first", () => {
    const holds = [
      hold({ id: "H-01", heldSince: "2026-01-01" }),
      hold({ id: "H-02", heldSince: "2024-01-01", releasedOn: "2024-06-01" }),
      hold({ id: "H-03", heldSince: "2025-01-01" }),
      hold({ id: "H-04", heldSince: "2027-01-10" }),
    ];
    expect(ongoing(holds, "2026-12-06").map((h) => h.id)).toEqual(["H-03", "H-01"]);
  });
});

describe("the same-period figure", () => {
  const strikes = [
    strike({ id: "S-1", date: "2024-10-31", killed: 100 }), // the day before: not counted
    strike({ id: "S-2", date: "2024-11-01", killed: 10 }), // the first day: counted
    strike({ id: "S-3", date: "2025-03-01", killed: 5 }),
    strike({ id: "S-4", date: "2025-04-01", killed: 50, sources: [source("Example News")] }), // one source
  ];

  it("counts only confirmed strikes on or after the date", () => {
    expect(killedSince(strikes, "2024-11-01")).toBe(15);
  });

  it("starts on the day the longest current hold began", () => {
    const released = hold({ id: "H-01", heldSince: "2024-01-01", releasedOn: "2024-02-01" });
    const holds = [released, hold({ id: "H-02", heldSince: "2025-01-01" }), hold({ id: "H-03", heldSince: "2024-11-01" })];
    expect(samePeriod(holds, strikes, "2026-12-06")).toEqual({ since: "2024-11-01", killed: 15, sample: true });
  });

  it("is absent when nothing is held", () => {
    const released = hold({ id: "H-01", heldSince: "2024-01-01", releasedOn: "2024-02-01" });
    expect(samePeriod([released], strikes, "2026-12-06")).toBeNull();
  });
});
