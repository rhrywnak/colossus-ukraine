import { describe, expect, it } from "vitest";

import { listClaims, listStatements } from "./data.ts";
import { claimAnchor, storyEntries } from "./story.ts";
import type { Claim, Statement } from "./types.ts";

/** A claim with only the fields a test cares about. */
function claim(id: string, date: string): Claim {
  return {
    id,
    date,
    by: "Spokesperson Example",
    claim: `Claim ${id}.`,
    sources: [],
    recordShows: "Sample record.",
    recordSources: [],
    sample: true,
  };
}

/** A statement by `slug` on `date` that links to `claimId`. */
function echo(id: string, slug: string, name: string, date: string, claimId: string): Statement {
  return {
    id,
    voice: { slug, name, role: { key: "analyst", label: "Analyst" } },
    date,
    quote: "Sample words.",
    where: "Example Forum",
    url: "https://example.org/s",
    archiveUrl: "https://example.org/archive/s",
    category: { key: "kremlin-claim", label: "Repeats a Kremlin claim" },
    claim: { id: claimId, claim: `Claim ${claimId}.` },
    sample: true,
  };
}

describe("storyEntries", () => {
  it("puts claims oldest first, ties by id, whatever order they come in", () => {
    const claims = [claim("c-10", "2026-01-01"), claim("c-02", "2014-05-01"), claim("c-01", "2014-05-01")];
    expect(storyEntries(claims, []).map((e) => e.claim.id)).toEqual(["c-01", "c-02", "c-10"]);
  });

  it("lists each voice once, by their earliest linking statement, ties by name", () => {
    const statements = [
      echo("ST-01", "b", "Voice B", "2025-01-01", "c-01"),
      echo("ST-02", "a", "Voice A", "2025-01-01", "c-01"),
      echo("ST-03", "c", "Voice C", "2024-01-01", "c-01"),
      echo("ST-04", "c", "Voice C", "2026-01-01", "c-01"),
      echo("ST-05", "d", "Voice D", "2024-01-01", "c-02"),
    ];
    const [first] = storyEntries([claim("c-01", "2014-01-01")], statements);
    expect(first?.repeatedBy).toEqual([
      { slug: "c", name: "Voice C" },
      { slug: "a", name: "Voice A" },
      { slug: "b", name: "Voice B" },
    ]);
  });

  it("gives a claim no one repeats an empty list", () => {
    expect(storyEntries([claim("c-01", "2014-01-01")], [])[0]?.repeatedBy).toEqual([]);
  });
});

describe("'Repeated by' and 'Echoes the claim' on the sample data", () => {
  it("match in both directions", async () => {
    const [claims, statements] = await Promise.all([listClaims(), listStatements()]);
    const entries = storyEntries(claims, statements);
    // Every echo is listed under its claim.
    for (const statement of statements) {
      if (statement.claim === undefined) continue;
      const entry = entries.find((e) => e.claim.id === statement.claim?.id);
      expect(entry?.repeatedBy.map((v) => v.slug)).toContain(statement.voice.slug);
    }
    // Every name under a claim has a statement that links to it.
    for (const { claim: c, repeatedBy } of entries) {
      for (const voice of repeatedBy) {
        expect(statements.some((s) => s.voice.slug === voice.slug && s.claim?.id === c.id)).toBe(true);
      }
    }
  });

  it("never has a statement echo a claim before the claim was first made", async () => {
    const claims = await listClaims();
    for (const statement of await listStatements()) {
      const echoed = claims.find((c) => c.id === statement.claim?.id);
      if (echoed !== undefined) expect(statement.date >= echoed.date, statement.id).toBe(true);
    }
  });

  it("has claims with two voices, with one, and with none", async () => {
    const entries = storyEntries(await listClaims(), await listStatements());
    const counts = Object.fromEntries(entries.map((e) => [e.claim.id, e.repeatedBy.length]));
    expect(counts).toEqual({
      "c-01": 0,
      "c-02": 0,
      "c-03": 2,
      "c-04": 0,
      "c-05": 0,
      "c-06": 0,
      "c-07": 2,
      "c-08": 1,
      "c-09": 1,
      "c-10": 1,
    });
  });
});

describe("claimAnchor", () => {
  it("is the claim's place on the Changing Story", () => {
    expect(claimAnchor("c-07")).toBe("/story#c-07");
  });
});
