import type { Hold, Source, Strike } from "../data/types.ts";

/** Test helpers: a source from `outlet`, and records with only the fields a test cares about. */
export function source(outlet: string): Source {
  return { outlet, url: "https://example.org/s", published: "2026-01-01", language: "en" };
}

export function strike(fields: Partial<Strike> & Pick<Strike, "id" | "date">): Strike {
  return {
    town: "Sample Town A",
    region: "Sample Region North",
    category: { key: "homes", label: "Homes" },
    killed: 1,
    injured: 0,
    children: 0,
    summary: "A test strike.",
    sources: [source("Example News"), source("Sample Wire")],
    sample: true,
    ...fields,
  };
}

export function hold(fields: Partial<Hold> & Pick<Hold, "id" | "heldSince">): Hold {
  return {
    what: "Sample package",
    approvedBy: "Example Congress",
    approvedOn: "2024-01-01",
    paidBy: "Example Country B",
    heldBy: "Example Office",
    summary: "A test hold.",
    sources: [source("Example News")],
    sample: true,
    ...fields,
  };
}
