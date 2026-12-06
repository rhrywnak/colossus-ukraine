import { describe, expect, it } from "vitest";

import { daysBetween, formatCount, formatDate, isoDay } from "./time.ts";

describe("daysBetween", () => {
  it.each([
    ["2026-12-06", "2026-12-06", 0],
    ["2026-12-05", "2026-12-06", 1],
    ["2026-01-31", "2026-02-01", 1],
    ["2025-12-31", "2026-01-01", 1],
    ["2024-02-28", "2024-03-01", 2], // 2024 is a leap year: 29 February is a day
    ["2025-02-28", "2025-03-01", 1],
    ["2026-03-28", "2026-03-30", 2], // across Europe's spring clock change
    ["2024-11-01", "2026-12-06", 765],
    ["2025-06-10", "2026-12-06", 544],
    ["2026-02-20", "2026-12-06", 289],
    ["2026-09-01", "2026-12-06", 96],
  ])("from %s to %s is %i", (from, to, days) => {
    expect(daysBetween(from, to)).toBe(days);
  });
});

describe("isoDay", () => {
  it("writes the reader's calendar day", () => {
    expect(isoDay(new Date(2026, 11, 6, 23, 59))).toBe("2026-12-06");
    expect(isoDay(new Date(2026, 0, 1, 0, 0))).toBe("2026-01-01");
  });
});

describe("formatting", () => {
  it("writes dates out", () => {
    expect(formatDate("2026-11-02")).toBe("2 November 2026");
    expect(formatDate("2024-02-29")).toBe("29 February 2024");
  });

  it("groups thousands", () => {
    expect(formatCount(1000000)).toBe("1,000,000");
    expect(formatCount(85)).toBe("85");
  });
});
