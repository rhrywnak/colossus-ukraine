import { describe, expect, it } from "vitest";

import { scrollEdges } from "./useScrollEdges.ts";

describe("scrollEdges (the nav's fades)", () => {
  it("shows no fade when the whole row fits", () => {
    expect(scrollEdges({ scrollLeft: 0, clientWidth: 600, scrollWidth: 600 })).toEqual({ left: false, right: false });
  });

  it("fades the right edge at the start of a row that goes on", () => {
    expect(scrollEdges({ scrollLeft: 0, clientWidth: 340, scrollWidth: 620 })).toEqual({ left: false, right: true });
  });

  it("fades both edges in the middle, and only the left at the end", () => {
    expect(scrollEdges({ scrollLeft: 100, clientWidth: 340, scrollWidth: 620 })).toEqual({ left: true, right: true });
    expect(scrollEdges({ scrollLeft: 280, clientWidth: 340, scrollWidth: 620 })).toEqual({ left: true, right: false });
  });

  it("allows a pixel of rounding at each end", () => {
    expect(scrollEdges({ scrollLeft: 0.5, clientWidth: 340, scrollWidth: 620 }).left).toBe(false);
    expect(scrollEdges({ scrollLeft: 279.5, clientWidth: 340, scrollWidth: 620 }).right).toBe(false);
  });
});
